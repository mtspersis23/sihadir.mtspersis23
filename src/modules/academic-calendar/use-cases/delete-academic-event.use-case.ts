import { AcademicEventRepository } from "../repositories/academic-event.repository";

export class DeleteAcademicEventUseCase {
  constructor(private repo = new AcademicEventRepository()) {}

  async execute(id: string) {
    // 1. Check event exists
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Agenda akademik tidak ditemukan");
    }

    // 2. Delete
    await this.repo.delete(id);

    return { success: true, message: `Agenda "${existing.title}" berhasil dihapus` };
  }
}
