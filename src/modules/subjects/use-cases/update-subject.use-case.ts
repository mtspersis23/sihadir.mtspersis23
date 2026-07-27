import { SubjectRepository } from "../repositories/subject.repository";
import { UpdateSubjectSchema, UpdateSubjectInput } from "../schemas/subject.schema";

export class UpdateSubjectUseCase {
  constructor(private repo = new SubjectRepository()) {}

  async execute(id: string, input: UpdateSubjectInput) {
    const existingSubject = await this.repo.findById(id);
    if (!existingSubject) {
      throw new Error("Mata pelajaran tidak ditemukan");
    }

    const result = UpdateSubjectSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { code, name, description, isNonKbm } = result.data;

    // Check code uniqueness with other records
    if (code !== existingSubject.code) {
      const duplicate = await this.repo.findByCode(code);
      if (duplicate) {
        throw new Error(`Mata pelajaran dengan kode "${code}" sudah terdaftar.`);
      }
    }

    return this.repo.update(id, { code, name, description, isNonKbm });
  }
}
