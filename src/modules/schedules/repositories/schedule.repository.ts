import { prisma } from "@/src/common/lib/prisma";
import { DayOfWeek } from "@prisma/client";

export class ScheduleRepository {
  async findAll(semesterId: string) {
    return prisma.masterSchedule.findMany({
      where: { semesterId },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            grade: true,
          },
        },
        subject: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        teacher: {
          select: {
            id: true,
            name: true,
          },
        },
        period: {
          select: {
            id: true,
            periodNumber: true,
            startTime: true,
            endTime: true,
          },
        },
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { period: { periodNumber: "asc" } },
      ],
    });
  }

  async findByClass(classId: string, semesterId: string) {
    return prisma.masterSchedule.findMany({
      where: {
        classId,
        semesterId,
      },
      include: {
        subject: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        teacher: {
          select: {
            id: true,
            name: true,
          },
        },
        period: {
          select: {
            id: true,
            periodNumber: true,
            startTime: true,
            endTime: true,
          },
        },
      },
      orderBy: {
        period: {
          periodNumber: "asc",
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.masterSchedule.findUnique({
      where: { id },
      include: {
        class: true,
        subject: true,
        teacher: true,
        period: true,
      },
    });
  }

  async create(data: {
    dayOfWeek: DayOfWeek;
    periodId: string;
    classId: string;
    subjectId: string;
    teacherId: string;
    semesterId: string;
  }) {
    return prisma.masterSchedule.create({
      data,
      include: {
        class: true,
        subject: true,
        teacher: true,
        period: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      dayOfWeek: DayOfWeek;
      periodId: string;
      classId: string;
      subjectId: string;
      teacherId: string;
    }
  ) {
    return prisma.masterSchedule.update({
      where: { id },
      data,
      include: {
        class: true,
        subject: true,
        teacher: true,
        period: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.masterSchedule.delete({
      where: { id },
    });
  }

  /**
   * Checks if a teacher has another schedule on the same day and period.
   * Returns the conflicting schedule if it exists.
   */
  async checkTeacherConflict(
    teacherId: string,
    dayOfWeek: DayOfWeek,
    periodId: string,
    semesterId: string,
    excludeScheduleId?: string
  ) {
    return prisma.masterSchedule.findFirst({
      where: {
        teacherId,
        dayOfWeek,
        periodId,
        semesterId,
        NOT: excludeScheduleId ? { id: excludeScheduleId } : undefined,
      },
      include: {
        class: {
          select: {
            name: true,
          },
        },
      },
    });
  }

  /**
   * Checks if a class already has a schedule on the same day and period.
   * Returns the conflicting schedule if it exists.
   */
  async checkClassConflict(
    classId: string,
    dayOfWeek: DayOfWeek,
    periodId: string,
    semesterId: string,
    excludeScheduleId?: string
  ) {
    return prisma.masterSchedule.findFirst({
      where: {
        classId,
        dayOfWeek,
        periodId,
        semesterId,
        NOT: excludeScheduleId ? { id: excludeScheduleId } : undefined,
      },
      include: {
        subject: {
          select: {
            name: true,
          },
        },
      },
    });
  }
}
