import { SubjectRepository } from "../repositories/subject.repository";

export class DeleteSubjectUseCase {
  constructor(private repo = new SubjectRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Mata pelajaran tidak ditemukan");
    }

    await this.repo.delete(id);
    return { success: true, message: `Mata pelajaran "${existing.name}" berhasil dihapus` };
  }
}
