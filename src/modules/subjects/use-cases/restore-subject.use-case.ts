import { SubjectRepository } from "../repositories/subject.repository";

export class RestoreSubjectUseCase {
  constructor(private repo = new SubjectRepository()) {}

  async execute(id: string) {
    if (!id) {
      throw new Error("ID mata pelajaran wajib ditentukan");
    }

    const subject = await this.repo.findById(id);
    if (!subject) {
      throw new Error("Mata pelajaran tidak ditemukan");
    }

    return this.repo.restore(id);
  }
}
