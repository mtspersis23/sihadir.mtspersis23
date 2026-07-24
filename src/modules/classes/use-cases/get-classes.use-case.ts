import { ClassRepository } from "../repositories/class.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";

export class GetClassesUseCase {
  constructor(
    private classRepository: ClassRepository,
    private academicCycleRepository: AcademicCycleRepository
  ) {}

  async execute() {
    const activeYear = await this.academicCycleRepository.getActiveAcademicYear();
    return this.classRepository.findAll(activeYear?.id);
  }
}
