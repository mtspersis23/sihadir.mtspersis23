import { prisma } from "@/src/common/lib/prisma";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { DayOfWeek, AssignmentType } from "@prisma/client";

export class GenerateDailyAssignmentsUseCase {
  constructor(private academicCycleRepo = new AcademicCycleRepository()) {}

  async execute(date: Date) {
    // 1. Normalize date to midnight local time
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const dayNumber = targetDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    // Sunday (Ahad) has no class schedules
    if (dayNumber === 0) {
      throw new Error("Hari Ahad (Minggu) libur. Tidak ada jadwal pelajaran yang dapat digenerate.");
    }

    const dayOfWeekMap: Record<number, DayOfWeek> = {
      1: DayOfWeek.MONDAY,
      2: DayOfWeek.TUESDAY,
      3: DayOfWeek.WEDNESDAY,
      4: DayOfWeek.THURSDAY,
      5: DayOfWeek.FRIDAY,
      6: DayOfWeek.SATURDAY,
    };

    const dayEnum = dayOfWeekMap[dayNumber];

    // 2. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    // 3. Get master schedules for the given day in active semester
    const masterSchedules = await prisma.masterSchedule.findMany({
      where: {
        dayOfWeek: dayEnum,
        semesterId: activeSemester.id,
      },
    });

    if (masterSchedules.length === 0) {
      return {
        success: true,
        message: `Tidak ada jadwal pelajaran (Master Schedule) yang dikonfigurasi untuk hari ${dayEnum}.`,
        generatedCount: 0,
      };
    }

    let createdCount = 0;
    let updatedCount = 0;

    // 4. Process each schedule in a transaction
    await prisma.$transaction(async (tx) => {
      for (const schedule of masterSchedules) {
        // Check if daily assignment already exists for this master schedule on this date
        const existing = await tx.dailyAssignment.findFirst({
          where: {
            date: targetDate,
            masterScheduleId: schedule.id,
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
            },
          });
          createdCount++;
        }
      }
    });

    return {
      success: true,
      message: `Berhasil memproses Daily Assignment untuk tanggal ${targetDate.toLocaleDateString("id-ID")}.`,
      createdCount,
      updatedCount,
      totalProcessed: masterSchedules.length,
    };
  }
}
