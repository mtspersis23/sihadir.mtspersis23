import { SubjectRepository } from "../repositories/subject.repository";
import { CreateSubjectSchema, CreateSubjectInput } from "../schemas/subject.schema";

export class CreateSubjectUseCase {
  constructor(private repo = new SubjectRepository()) {}

  async execute(input: CreateSubjectInput) {
    const result = CreateSubjectSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { code, name, description, isNonKbm } = result.data;

    // Check code uniqueness (including soft-deleted records)
    const existing = await this.repo.findByCodeIncludeDeleted(code);
    if (existing) {
      if (existing.deletedAt !== null) {
        // Restore and update details
        await this.repo.restore(existing.id, name);
        return this.repo.update(existing.id, { name, description, isNonKbm });
      }
      throw new Error(`Mata pelajaran dengan kode "${code}" sudah terdaftar.`);
    }

    return this.repo.create({ code, name, description, isNonKbm });
  }
}
