import { StudentRepository } from "../repositories/student.repository";

export class GetStudentsUseCase {
  constructor(private studentRepository: StudentRepository) {}

  async execute() {
    return this.studentRepository.findAll();
  }
}
