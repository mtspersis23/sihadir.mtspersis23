import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { UpdateScheduleInput, UpdateScheduleSchema } from "../schemas/schedule.schema";

export class UpdateScheduleUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository()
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

    // 4. Check teacher conflict (excluding current schedule)
    const teacherConflict = await this.scheduleRepo.checkTeacherConflict(
      validated.teacherId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      id
    );
    if (teacherConflict) {
      throw new Error(
        `Guru tersebut sudah memiliki jadwal mengajar di kelas ${teacherConflict.class.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 5. Check class conflict (excluding current schedule)
    const classConflict = await this.scheduleRepo.checkClassConflict(
      validated.classId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id,
      id
    );
    if (classConflict) {
      throw new Error(
        `Kelas ini sudah terisi jadwal mata pelajaran ${classConflict.subject.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 6. Update schedule
    return this.scheduleRepo.update(id, validated);
  }
}
