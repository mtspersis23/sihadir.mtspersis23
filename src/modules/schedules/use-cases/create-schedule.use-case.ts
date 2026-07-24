import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { CreateScheduleInput, CreateScheduleSchema } from "../schemas/schedule.schema";

export class CreateScheduleUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository()
  ) {}

  async execute(input: CreateScheduleInput) {
    // 1. Validate Schema
    const validated = CreateScheduleSchema.parse(input);

    // 2. Get active semester
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      throw new Error("Tidak ada semester aktif. Harap hubungi administrator.");
    }

    // 3. Check teacher conflict
    const teacherConflict = await this.scheduleRepo.checkTeacherConflict(
      validated.teacherId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id
    );
    if (teacherConflict) {
      throw new Error(
        `Guru tersebut sudah memiliki jadwal mengajar di kelas ${teacherConflict.class.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 4. Check class conflict
    const classConflict = await this.scheduleRepo.checkClassConflict(
      validated.classId,
      validated.dayOfWeek,
      validated.periodId,
      activeSemester.id
    );
    if (classConflict) {
      throw new Error(
        `Kelas ini sudah terisi jadwal mata pelajaran ${classConflict.subject.name} pada hari dan jam pelajaran yang sama.`
      );
    }

    // 5. Create schedule
    return this.scheduleRepo.create({
      ...validated,
      semesterId: activeSemester.id,
    });
  }
}
