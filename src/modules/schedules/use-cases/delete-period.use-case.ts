import { PeriodRepository } from "../repositories/period.repository";

export class DeletePeriodUseCase {
  constructor(private repo = new PeriodRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Jam Pelajaran (JP) tidak ditemukan.");
    }

    await this.repo.delete(id);
    return { success: true, message: `Jam Pelajaran (JP) ${existing.periodNumber} berhasil dihapus.` };
  }
}
