import { TeacherRepository } from "../repositories/teacher.repository";

export class GetTeachersUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute() {
    return this.teacherRepository.findAll();
  }
}
