import { ExamRoomRepository } from "../repositories/exam-room.repository";

export class DeleteExamRoomUseCase {
  constructor(private repo = new ExamRoomRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Ruang ujian tidak ditemukan");
    }

    await this.repo.delete(id);
    return { success: true, message: `Ruang ujian "${existing.name}" berhasil dihapus` };
  }
}
