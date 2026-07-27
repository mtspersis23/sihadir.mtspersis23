import { prisma } from "@/src/common/lib/prisma";
import { AttendanceStatus } from "@prisma/client";

export class DailyTeacherAttendanceRepository {
  /**
   * Find a daily attendance record for a specific teacher on a specific date.
   */
  async findByTeacherAndDate(teacherId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyTeacherAttendance.findFirst({
      where: {
        teacherId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  /**
   * Upsert a daily attendance record.
   */
  async upsert(params: {
    teacherId: string;
    date: Date;
    status: AttendanceStatus;
    piketTeacherId?: string | null;
    notes?: string | null;
    checkInTime?: Date | null;
  }) {
    const startOfDay = new Date(params.date);
    startOfDay.setHours(0, 0, 0, 0);

    const existing = await this.findByTeacherAndDate(params.teacherId, params.date);

    if (existing) {
      return prisma.dailyTeacherAttendance.update({
        where: { id: existing.id },
        data: {
          status: params.status,
          piketTeacherId: params.piketTeacherId,
          notes: params.notes,
          checkInTime: params.checkInTime,
        },
      });
    } else {
      return prisma.dailyTeacherAttendance.create({
        data: {
          teacherId: params.teacherId,
          date: startOfDay,
          status: params.status,
          piketTeacherId: params.piketTeacherId,
          notes: params.notes,
          checkInTime: params.checkInTime,
        },
      });
    }
  }

  /**
   * Find all daily attendance records for a specific date, including teacher info.
   */
  async findAllForDate(date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all active teachers
    const teachers = await prisma.teacher.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
      },
      orderBy: { name: "asc" },
    });

    // Get existing daily attendance records for this date
    const attendances = await prisma.dailyTeacherAttendance.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        piketTeacher: {
          select: { name: true },
        },
      },
    });

    // Map them together
    return teachers.map((teacher) => {
      const attendance = attendances.find((a) => a.teacherId === teacher.id);
      return {
        teacher: {
          id: teacher.id,
          name: teacher.name,
          nip: teacher.nip,
        },
        attendance: attendance || null,
      };
    });
  }

  /**
   * Update or create teacher check-ins for all today's assignments when marked absent/sick.
   */
  async updateAllAssignmentsByStatus(teacherId: string, date: Date, status: AttendanceStatus) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all assignments for this teacher today
    const assignments = await prisma.dailyAssignment.findMany({
      where: {
        assignedTeacherId: teacherId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    // Loop and update/create teacher check-in status
    const promises = assignments.map(async (assignment) => {
      const existingCheckIn = await prisma.teacherAttendance.findUnique({
        where: { dailyAssignmentId: assignment.id },
      });

      if (existingCheckIn) {
        return prisma.teacherAttendance.update({
          where: { id: existingCheckIn.id },
          data: {
            status: status,
            checkInTime: new Date(), // updated time
          },
        });
      } else {
        return prisma.teacherAttendance.create({
          data: {
            dailyAssignmentId: assignment.id,
            status: status,
            checkInTime: new Date(),
          },
        });
      }
    });

    await Promise.all(promises);
  }
}
