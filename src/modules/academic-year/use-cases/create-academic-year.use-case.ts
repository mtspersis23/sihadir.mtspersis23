import { AcademicYearRepository } from "../repositories/academic-year.repository";
import { CreateAcademicYearSchema, CreateAcademicYearInput } from "../schemas/academic-year.schema";

export class CreateAcademicYearUseCase {
  constructor(private repo = new AcademicYearRepository()) {}

  async execute(input: CreateAcademicYearInput) {
    const result = CreateAcademicYearSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name } = result.data;

    // Check year uniqueness
    const existing = await this.repo.findByName(name);
    if (existing) {
      throw new Error(`Tahun Akademik "${name}" sudah terdaftar.`);
    }

    // Create the year
    const year = await this.repo.createYear(name);

    // Automatically create Ganjil and Genap semesters under it
    await this.repo.createSemester(year.id, "Ganjil");
    await this.repo.createSemester(year.id, "Genap");

    return year;
  }
}
