import { prisma } from "@/src/common/lib/prisma";
import { AttendanceStatus, StudentAttendanceStatus } from "@prisma/client";

export class AttendanceRepository {
  /**
   * Find today's daily assignments for a specific teacher.
   */
  async findTodayAssignmentsForTeacher(teacherId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyAssignment.findMany({
      where: {
        assignedTeacherId: teacherId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        class: true,
        subject: true,
        period: true,
        teacherAttendance: true,
      },
      orderBy: {
        period: {
          periodNumber: "asc",
        },
      },
    });
  }

  /**
   * Find today's daily assignments for administrator/curriculum (all classes)
   */
  async findTodayAssignmentsForAll(date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyAssignment.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        class: true,
        subject: true,
        period: true,
        assignedTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        teacherAttendance: true,
        _count: {
          select: {
            studentAttendances: true,
          },
        },
      },
      orderBy: [
        { class: { name: "asc" } },
        { period: { periodNumber: "asc" } },
      ],
    });
  }

  /**
   * Find daily assignment with period, subject, class, and students enrolled.
   */
  async findAssignmentDetails(id: string) {
    return prisma.dailyAssignment.findUnique({
      where: { id },
      include: {
        class: {
          include: {
            enrollments: {
              include: {
                student: true,
              },
              orderBy: {
                student: {
                  name: "asc",
                },
              },
            },
          },
        },
        subject: true,
        period: true,
        teacherAttendance: true,
        studentAttendances: true,
      },
    });
  }

  /**
   * Save or update teacher check-in attendance.
   */
  async checkInTeacher(data: {
    dailyAssignmentId: string;
    latitude: number;
    longitude: number;
    status: AttendanceStatus;
    checkInTime: Date;
  }) {
    return prisma.teacherAttendance.upsert({
      where: {
        dailyAssignmentId: data.dailyAssignmentId,
      },
      update: {
        latitude: data.latitude,
        longitude: data.longitude,
        status: data.status,
        checkInTime: data.checkInTime,
      },
      create: {
        dailyAssignmentId: data.dailyAssignmentId,
        latitude: data.latitude,
        longitude: data.longitude,
        status: data.status,
        checkInTime: data.checkInTime,
      },
    });
  }

  /**
   * Find all linked DailyAssignments for a combined class group (kelas gabung).
   * Returns all other daily assignments that share the same combined group on the same date.
   */
  async findLinkedDailyAssignments(dailyAssignmentId: string) {
    const assignment = await prisma.dailyAssignment.findUnique({
      where: { id: dailyAssignmentId },
      include: {
        masterSchedule: true,
      },
    });

    if (!assignment?.masterSchedule) return [];

    // The group is defined by the parent schedule ID
    const parentId = assignment.masterSchedule.linkedScheduleId ?? assignment.masterSchedule.id;

    // Find all master schedule IDs in this group
    const groupSchedules = await prisma.masterSchedule.findMany({
      where: {
        OR: [
          { id: parentId },
          { linkedScheduleId: parentId }
        ]
      },
      select: { id: true }
    });

    const scheduleIds = groupSchedules.map(s => s.id).filter(id => id !== assignment.masterScheduleId);
    if (scheduleIds.length === 0) return [];

    const startOfDay = new Date(assignment.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(assignment.date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyAssignment.findMany({
      where: {
        masterScheduleId: { in: scheduleIds },
        date: { gte: startOfDay, lte: endOfDay },
      },
      include: {
        teacherAttendance: true,
      },
    });
  }

  /**
   * Save or update student attendances for a daily assignment session.
   */
  async saveStudentAttendances(
    dailyAssignmentId: string,
    attendances: { studentId: string; status: StudentAttendanceStatus; notes?: string | null }[]
  ) {
    return prisma.$transaction(
      attendances.map((att) =>
        prisma.studentAttendance.upsert({
          where: {
            dailyAssignmentId_studentId: {
              dailyAssignmentId,
              studentId: att.studentId,
            },
          },
          update: {
            status: att.status,
            notes: att.notes || null,
          },
          create: {
            dailyAssignmentId,
            studentId: att.studentId,
            status: att.status,
            notes: att.notes || null,
          },
        })
      )
    );
  }
}
