import { AcademicYearRepository } from "../repositories/academic-year.repository";

export class SetActiveSemesterUseCase {
  constructor(private repo = new AcademicYearRepository()) {}

  async execute(id: string) {
    return this.repo.setActiveSemester(id);
  }
}
