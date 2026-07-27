import { prisma } from "@/src/common/lib/prisma";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { DayOfWeek, AssignmentType } from "@prisma/client";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";

export class GenerateDailyAssignmentsUseCase {
  constructor(
    private academicCycleRepo = new AcademicCycleRepository(),
    private checkDateAvailability = new CheckDateAvailabilityUseCase()
  ) {}

  async execute(date: Date) {
    // 1. Normalize date to midnight local time
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // 2. Check academic calendar (holidays, study tours, exams, etc.)
    const availability = await this.checkDateAvailability.execute(targetDate);
    if (!availability.isSchoolDay) {
      const reason = availability.event
        ? `${availability.event.title} (${availability.event.eventType})`
        : availability.reason;
      return {
        success: true,
        skipped: true,
        message: `KBM tidak aktif pada tanggal ini: ${reason}. Tidak ada Daily Assignment yang dibuat.`,
        generatedCount: 0,
        updatedCount: 0,
      };
    }

    const dayNumber = targetDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    const dayOfWeekMap: Record<number, DayOfWeek> = {
      0: DayOfWeek.MONDAY, // Map Sunday to Monday's schedule as a fallback for testing overrides
      1: DayOfWeek.MONDAY,
      2: DayOfWeek.TUESDAY,
      3: DayOfWeek.WEDNESDAY,
      4: DayOfWeek.THURSDAY,
      5: DayOfWeek.FRIDAY,
      6: DayOfWeek.SATURDAY,
    };

    const dayEnum = dayOfWeekMap[dayNumber];

    // 3. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    // 3.5. Find active schedule set
    const activeScheduleSet = await prisma.scheduleSet.findFirst({
      where: {
        semesterId: activeSemester.id,
        isActive: true,
      },
    });

    // 4. Get master schedules for the given day in active semester and active set
    const masterSchedules = await prisma.masterSchedule.findMany({
      where: {
        dayOfWeek: dayEnum,
        semesterId: activeSemester.id,
        scheduleSetId: activeScheduleSet ? activeScheduleSet.id : null,
      },
      include: {
        class: true,
        subject: true,
      },
    });

    if (masterSchedules.length === 0) {
      return {
        success: true,
        message: `Tidak ada jadwal pelajaran (Master Schedule) yang dikonfigurasi untuk hari ${dayEnum} pada set jadwal ${activeScheduleSet ? `"${activeScheduleSet.name}"` : "Default"}.`,
        generatedCount: 0,
      };
    }

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    // 4.5. Fetch existing daily assignments for this date to avoid N+1 queries in loop
    const existingAssignments = await prisma.dailyAssignment.findMany({
      where: {
        date: targetDate,
      },
      include: {
        teacherAttendance: true,
        _count: {
          select: {
            studentAttendances: true,
          },
        },
      },
    });

    const existingMap = new Map<string, typeof existingAssignments[0]>();
    for (const a of existingAssignments) {
      if (a.masterScheduleId) {
        existingMap.set(a.masterScheduleId, a);
      }
    }

    // Cache for grade availability to avoid redundant database calls inside loop
    const gradeAvailabilityCache = new Map<number, boolean>();

    // 5. Process each schedule in a transaction
    await prisma.$transaction(async (tx) => {
      for (const schedule of masterSchedules) {
        // Skip Non-KBM events/activities entirely
        if (schedule.subject.isNonKbm) {
          skippedCount++;
          continue;
        }

        // Check if this specific grade level has a KBM blocker event today
        let isGradeActive = gradeAvailabilityCache.get(schedule.class.grade);
        if (isGradeActive === undefined) {
          const gradeAvailability = await this.checkDateAvailability.execute(targetDate, schedule.class.grade);
          isGradeActive = gradeAvailability.isSchoolDay;
          gradeAvailabilityCache.set(schedule.class.grade, isGradeActive);
        }

        if (!isGradeActive) {
          // If KBM is inactive for this grade level, skip generating assignment
          skippedCount++;
          continue;
        }

        // Get from in-memory map
        const existing = existingMap.get(schedule.id);

        if (existing) {
          // If no attendance recorded, we can safely update it in case master schedule was updated
          const hasAttendance = existing.teacherAttendance || existing._count.studentAttendances > 0;
          if (!hasAttendance) {
            await tx.dailyAssignment.update({
              where: { id: existing.id },
              data: {
                periodId: schedule.periodId,
                classId: schedule.classId,
                subjectId: schedule.subjectId,
                originalTeacherId: schedule.teacherId,
                assignedTeacherId: schedule.teacherId,
                examRoomId: schedule.examRoomId,
              },
            });
            updatedCount++;
          }
        } else {
          // Create new daily assignment
          await tx.dailyAssignment.create({
            data: {
              date: targetDate,
              masterScheduleId: schedule.id,
              periodId: schedule.periodId,
              classId: schedule.classId,
              subjectId: schedule.subjectId,
              originalTeacherId: schedule.teacherId,
              assignedTeacherId: schedule.teacherId,
              assignmentType: AssignmentType.NORMAL,
              examRoomId: schedule.examRoomId,
            },
          });
          createdCount++;
        }
      }
    });

    return {
      success: true,
      message: `Berhasil memproses Daily Assignment untuk tanggal ${targetDate.toLocaleDateString("id-ID")}. (Dibuat: ${createdCount}, Diupdate: ${updatedCount}, Diskip: ${skippedCount})`,
      createdCount,
      updatedCount,
      skippedCount,
      totalProcessed: masterSchedules.length,
    };
  }
}
