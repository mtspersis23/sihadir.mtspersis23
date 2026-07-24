import { ScheduleRepository } from "../repositories/schedule.repository";

export class DeleteScheduleUseCase {
  constructor(private scheduleRepo = new ScheduleRepository()) {}

  async execute(id: string) {
    const existing = await this.scheduleRepo.findById(id);
    if (!existing) {
      throw new Error("Jadwal pelajaran tidak ditemukan.");
    }

    return this.scheduleRepo.delete(id);
  }
}
