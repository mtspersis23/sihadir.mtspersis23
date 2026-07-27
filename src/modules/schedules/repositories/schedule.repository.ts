import { prisma } from "@/src/common/lib/prisma";
import { DayOfWeek } from "@prisma/client";

export class ScheduleRepository {
  async findAll(semesterId: string, scheduleSetId?: string | null) {
    const where: any = { semesterId };
    if (scheduleSetId !== undefined) {
      where.scheduleSetId = scheduleSetId;
    }
    return prisma.masterSchedule.findMany({
      where,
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
            isNonKbm: true,
            description: true,
          },
        },
        teacher: {
          select: {
            id: true,
            name: true,
            code: true,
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
        examRoom: {
          select: {
            id: true,
            name: true,
          },
        },
        linkedBy: {
          select: {
            id: true,
          },
        },
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { period: { periodNumber: "asc" } },
      ],
    });
  }

  async findByClass(classId: string, semesterId: string, scheduleSetId?: string | null) {
    const where: any = { classId, semesterId };
    if (scheduleSetId !== undefined) {
      where.scheduleSetId = scheduleSetId;
    }
    return prisma.masterSchedule.findMany({
      where,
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
            code: true,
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
        examRoom: {
          select: {
            id: true,
            name: true,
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
        examRoom: true,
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
    scheduleSetId?: string | null;
    examRoomId?: string | null;
    linkedScheduleId?: string | null;
  }) {
    return prisma.masterSchedule.create({
      data,
      include: {
        class: true,
        subject: true,
        teacher: true,
        period: true,
        examRoom: true,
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
      scheduleSetId?: string | null;
      examRoomId?: string | null;
      linkedScheduleId?: string | null;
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
        examRoom: true,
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
    scheduleSetId?: string | null,
    excludeScheduleId?: string
  ) {
    return prisma.masterSchedule.findFirst({
      where: {
        teacherId,
        dayOfWeek,
        periodId,
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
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
    scheduleSetId?: string | null,
    excludeScheduleId?: string
  ) {
    return prisma.masterSchedule.findFirst({
      where: {
        classId,
        dayOfWeek,
        periodId,
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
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

  /**
   * Checks if an exam room already has a schedule on the same day and period.
   * Returns the conflicting schedule if it exists.
   */
  async checkExamRoomConflict(
    examRoomId: string,
    dayOfWeek: DayOfWeek,
    periodId: string,
    semesterId: string,
    scheduleSetId?: string | null,
    excludeScheduleId?: string
  ) {
    return prisma.masterSchedule.findFirst({
      where: {
        examRoomId,
        dayOfWeek,
        periodId,
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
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

  async deleteByClass(classId: string, scheduleSetId: string | null, semesterId: string) {
    return prisma.masterSchedule.deleteMany({
      where: {
        classId,
        scheduleSetId,
        semesterId,
      },
    });
  }

  async findExistingTeacherSchedules(
    teacherIds: string[],
    semesterId: string,
    scheduleSetId?: string | null
  ) {
    if (teacherIds.length === 0) return [];
    return prisma.masterSchedule.findMany({
      where: {
        teacherId: {
          in: teacherIds,
        },
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
      },
      include: {
        class: {
          select: {
            name: true,
          },
        },
        subject: {
          select: {
            name: true,
          },
        },
      },
    });
  }

  async findExistingClassSchedules(
    classId: string,
    semesterId: string,
    scheduleSetId?: string | null
  ) {
    return prisma.masterSchedule.findMany({
      where: {
        classId,
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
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

  async createMany(
    schedules: Array<{
      dayOfWeek: DayOfWeek;
      periodId: string;
      classId: string;
      subjectId: string;
      teacherId: string;
      semesterId: string;
      scheduleSetId?: string | null;
      examRoomId?: string | null;
    }>
  ) {
    return prisma.masterSchedule.createMany({
      data: schedules,
    });
  }

  /**
   * After bulk insert, scan for schedules where same teacher+subject appear in
   * multiple classes on the same day & period. Link them via linkedScheduleId.
   * Only links pairs that are not yet linked (linkedScheduleId IS NULL).
   */
  async linkCombinedSchedules(
    semesterId: string,
    scheduleSetId?: string | null
  ) {
    // Fetch all schedules for this semester and set
    const schedules = await prisma.masterSchedule.findMany({
      where: {
        semesterId,
        scheduleSetId: scheduleSetId !== undefined ? scheduleSetId : undefined,
      },
      select: {
        id: true,
        teacherId: true,
        subjectId: true,
        dayOfWeek: true,
        periodId: true,
        classId: true,
        linkedScheduleId: true,
      },
    });

    // Find all IDs that are already part of a linked pair
    const linkedIds = new Set<string>();
    for (const s of schedules) {
      if (s.linkedScheduleId) {
        linkedIds.add(s.id);
        linkedIds.add(s.linkedScheduleId);
      }
    }

    // Filter schedules that are not linked at all
    const unlinkedSchedules = schedules.filter(s => !linkedIds.has(s.id));

    // Group by teacher+subject+day+period
    const groupMap = new Map<string, typeof unlinkedSchedules>();
    for (const s of unlinkedSchedules) {
      const key = `${s.teacherId}_${s.subjectId}_${s.dayOfWeek}_${s.periodId}`;
      if (!groupMap.has(key)) groupMap.set(key, []);
      groupMap.get(key)!.push(s);
    }

    for (const [, group] of groupMap) {
      // Only process pairs across different classes
      const distinct = group.filter(
        (s, i, arr) => arr.findIndex((x) => x.classId === s.classId) === i
      );
      if (distinct.length >= 2) {
        const [parent, ...children] = distinct;
        // Link all children to the first (parent) schedule
        for (const child of children) {
          await prisma.masterSchedule.update({
            where: { id: child.id },
            data: { linkedScheduleId: parent.id },
          });
        }
      }
    }
  }
}
