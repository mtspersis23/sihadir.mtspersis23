import { SubjectRepository } from "../repositories/subject.repository";

export class DeleteSubjectsUseCase {
  constructor(private repo = new SubjectRepository()) {}

  async execute(ids: string[]) {
    if (!ids || ids.length === 0) {
      throw new Error("Tidak ada mata pelajaran terpilih");
    }

    await this.repo.deleteMany(ids);
    return { success: true, message: `${ids.length} mata pelajaran berhasil dihapus` };
  }
}
