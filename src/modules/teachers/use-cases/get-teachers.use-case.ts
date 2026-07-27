import { TeacherRepository } from "../repositories/teacher.repository";

export class GetTeachersUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(includeDeleted: boolean = false, includePlaceholders: boolean = true) {
    return this.teacherRepository.findAll(includeDeleted, includePlaceholders);
  }
}
