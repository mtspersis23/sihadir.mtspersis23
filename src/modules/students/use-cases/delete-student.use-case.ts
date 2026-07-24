import { StudentRepository } from "../repositories/student.repository";

export class DeleteStudentUseCase {
  constructor(private studentRepository: StudentRepository) {}

  async execute(id: string) {
    if (!id) {
      throw new Error("ID siswa wajib ditentukan");
    }
    return this.studentRepository.delete(id);
  }
}
