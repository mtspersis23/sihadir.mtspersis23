import { prisma } from "@/src/common/lib/prisma";
import { AttendanceStatus, AssignmentType } from "@prisma/client";

export class PiketRepository {
  /**
   * Create a new teacher task learning description.
   */
  async createTeacherTask(data: {
    dailyAssignmentId: string;
    title: string;
    description: string;
    attachmentUrl?: string | null;
    notesForPiket?: string | null;
  }) {
    return prisma.teacherTask.create({
      data: {
        dailyAssignmentId: data.dailyAssignmentId,
        title: data.title,
        description: data.description,
        attachmentUrl: data.attachmentUrl || null,
        notesForPiket: data.notesForPiket || null,
      },
    });
  }

  /**
   * Update the teacher attendance status to EXCUSED/ABSENT with reason.
   */
  async updateAssignmentTeacherStatus(
    dailyAssignmentId: string,
    status: AttendanceStatus,
    reason: string | null
  ) {
    return prisma.teacherAttendance.upsert({
      where: {
        dailyAssignmentId,
      },
      update: {
        status,
        reason: reason || null,
      },
      create: {
        dailyAssignmentId,
        status,
        reason: reason || null,
      },
    });
  }

  /**
   * Fetch all daily assignments for a given date.
   * Useful for filtering class sessions needing piket monitoring.
   */
  async findDailyAssignmentsForDate(date: Date) {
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
        originalTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        assignedTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        teacherAttendance: true,
        teacherTasks: true,
        monitoringLogs: {
          include: {
            piketTeacher: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { period: { periodNumber: "asc" } },
        { class: { name: "asc" } },
      ],
    });
  }

  /**
   * Save or update monitoring log by the duty teacher (piket).
   */
  async saveMonitoringLog(data: {
    dailyAssignmentId: string;
    piketTeacherId: string;
    notes: string | null;
    isCompleted: boolean;
  }) {
    return prisma.$transaction(async (tx) => {
      // 1. Create or update MonitoringLog
      const log = await tx.monitoringLog.create({
        data: {
          dailyAssignmentId: data.dailyAssignmentId,
          piketTeacherId: data.piketTeacherId,
          notes: data.notes || null,
          isCompleted: data.isCompleted,
        },
      });

      // 2. If monitoring is completed, update the assignment type to PIKET
      if (data.isCompleted) {
        await tx.dailyAssignment.update({
          where: { id: data.dailyAssignmentId },
          data: {
            assignmentType: AssignmentType.PIKET,
            assignedTeacherId: data.piketTeacherId, // the piket teacher takes over
          },
        });
      }

      return log;
    });
  }
}
