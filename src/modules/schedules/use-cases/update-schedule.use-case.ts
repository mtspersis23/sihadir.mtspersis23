import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { UpdateScheduleInput, UpdateScheduleSchema } from "../schemas/schedule.schema";
import { PeriodRepository } from "../repositories/period.repository";

export class UpdateScheduleUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository(),
    private periodRepo = new PeriodRepository()
  ) {}

  async execute(id: string, input: UpdateScheduleInput) {
    // 1. Validate Schema
    const validated = UpdateScheduleSchema.parse(input);

    // 2. Verify schedule exists
    const existing = await this.scheduleRepo.findById(id);
    if (!existing) {
      throw new Error("Jadwal pelajaran tidak ditemukan.");
    }

    // 3. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    // 3.5 Check if period is a break
    const period = await this.periodRepo.findById(validated.periodId);
    if (period?.isBreak) {
      throw new Error("Tidak dapat menempatkan jadwal mata pelajaran pada waktu istirahat.");
    }

    // 4. Check teacher conflict (excluding current schedule)
    const teacherConflict = await this.scheduleRepo.checkTeacherConflict(
      validated.teacherId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      validated.scheduleSetId,
      id
    );

    if (teacherConflict) {
      if (teacherConflict.subjectId !== validated.subjectId) {
        throw new Error(
          `Guru tersebut sudah memiliki jadwal mengajar/mengawas di kelas ${teacherConflict.class.name} pada hari dan jam pelajaran yang sama.`
        );
      }
    }

    // 5. Check class conflict (excluding current schedule)
    const classConflict = await this.scheduleRepo.checkClassConflict(
      validated.classId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      validated.scheduleSetId,
      id
    );
    if (classConflict) {
      throw new Error(
        `Kelas ini sudah terisi jadwal mata pelajaran ${classConflict.subject.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 5.5 Check exam room conflict (excluding current schedule)
    if (validated.examRoomId) {
      const roomConflict = await this.scheduleRepo.checkExamRoomConflict(
        validated.examRoomId,
        validated.dayOfWeek,
        validated.periodId,
        activeSemester.id,
        validated.scheduleSetId,
        id
      );
      if (roomConflict) {
        throw new Error(
          `Ruang ujian ini sudah terisi oleh kelas ${roomConflict.class.name} pada hari dan jam pelajaran yang sama.`
        );
      }
    }

    // If it's a combined class, get the linked schedule ID
    const linkedScheduleId = (teacherConflict && teacherConflict.subjectId === validated.subjectId)
      ? (teacherConflict.linkedScheduleId || teacherConflict.id)
      : validated.linkedScheduleId;

    // 6. Update schedule
    return this.scheduleRepo.update(id, {
      ...validated,
      linkedScheduleId,
    });
  }
}
