import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { CreateScheduleInput, CreateScheduleSchema } from "../schemas/schedule.schema";
import { PeriodRepository } from "../repositories/period.repository";
import { prisma } from "@/src/common/lib/prisma";

export class CreateScheduleUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository(),
    private periodRepo = new PeriodRepository()
  ) {}

  async execute(input: CreateScheduleInput) {
    // 1. Validate Schema
    const validated = CreateScheduleSchema.parse(input);

    // 2. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    // 2.5 Check if period is a break
    const period = await this.periodRepo.findById(validated.periodId);
    if (period?.isBreak) {
      throw new Error("Tidak dapat menempatkan jadwal mata pelajaran pada waktu istirahat.");
    }

    // 3. Check teacher conflict
    const teacherConflict = await this.scheduleRepo.checkTeacherConflict(
      validated.teacherId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      validated.scheduleSetId
    );

    if (teacherConflict) {
      // If same teacher, same day, same period, but different class and different subject, it's a conflict.
      // If it's the same subject, we treat it as a combined class (kelas gabung) and allow it.
      if (teacherConflict.subjectId !== validated.subjectId) {
        throw new Error(
          `Guru tersebut sudah memiliki jadwal mengajar/mengawas di kelas ${teacherConflict.class.name} pada hari dan jam pelajaran yang sama.`
        );
      }
    }

    // 4. Check class conflict
    const classConflict = await this.scheduleRepo.checkClassConflict(
      validated.classId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      validated.scheduleSetId
    );
    if (classConflict) {
      throw new Error(
        `Kelas ini sudah terisi jadwal mata pelajaran ${classConflict.subject.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 4.5 Check exam room conflict
    if (validated.examRoomId) {
      const roomConflict = await this.scheduleRepo.checkExamRoomConflict(
        validated.examRoomId,
        validated.dayOfWeek,
        validated.periodId,
        activeSemester.id,
        validated.scheduleSetId
      );
      if (roomConflict) {
        throw new Error(
          `Ruang ujian ini sudah terisi oleh kelas ${roomConflict.class.name} pada hari dan jam pelajaran yang sama.`
        );
      }
    }

    // If it's a combined class, we can set the linkedScheduleId when creating
    const linkedScheduleId = (teacherConflict && teacherConflict.subjectId === validated.subjectId)
      ? (teacherConflict.linkedScheduleId || teacherConflict.id)
      : validated.linkedScheduleId;

    // 5. Create schedule
    return this.scheduleRepo.create({
      ...validated,
      linkedScheduleId,
      semesterId: activeSemester.id,
    });
  }
}
