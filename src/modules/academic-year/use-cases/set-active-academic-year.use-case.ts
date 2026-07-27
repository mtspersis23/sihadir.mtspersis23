import { AcademicYearRepository } from "../repositories/academic-year.repository";

export class SetActiveAcademicYearUseCase {
  constructor(private repo = new AcademicYearRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Tahun Akademik tidak ditemukan");
    }

    return this.repo.setActiveYear(id);
  }
}
