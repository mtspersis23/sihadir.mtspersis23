import { ScheduleSetRepository } from "../repositories/schedule-set.repository";

export class SetActiveScheduleSetUseCase {
  constructor(private repo = new ScheduleSetRepository()) {}

  async execute(id: string, semesterId: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Set jadwal tidak ditemukan");
    }

    await this.repo.setActive(id, semesterId);
    return { success: true, message: `Set jadwal "${existing.name}" sekarang aktif` };
  }
}
