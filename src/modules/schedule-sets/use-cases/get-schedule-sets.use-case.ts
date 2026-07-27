import { ScheduleSetRepository } from "../repositories/schedule-set.repository";

export class GetScheduleSetsUseCase {
  constructor(private repo = new ScheduleSetRepository()) {}

  async execute(semesterId: string) {
    if (!semesterId) {
      throw new Error("Semester ID diperlukan");
    }
    return this.repo.findAll(semesterId);
  }
}
