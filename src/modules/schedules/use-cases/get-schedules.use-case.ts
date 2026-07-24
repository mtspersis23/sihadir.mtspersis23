import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";

export class GetSchedulesUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository()
  ) {}

  async execute() {
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      return {
        activeSemester: null,
        schedules: [],
      };
    }

    const schedules = await this.scheduleRepo.findAll(activeSemester.id);
    return {
      activeSemester: {
        id: activeSemester.id,
        name: activeSemester.name,
        academicYear: activeSemester.academicYear.name,
      },
      schedules,
    };
  }
}
