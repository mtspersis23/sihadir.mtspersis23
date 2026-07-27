import { ScheduleSetRepository } from "../repositories/schedule-set.repository";

export class DeleteScheduleSetUseCase {
  constructor(private repo = new ScheduleSetRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Set jadwal tidak ditemukan");
    }

    await this.repo.delete(id);
    return { success: true, message: `Set jadwal "${existing.name}" berhasil dihapus` };
  }
}
