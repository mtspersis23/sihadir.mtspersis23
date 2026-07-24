import { TeacherRepository } from "../repositories/teacher.repository";

export class DeleteTeacherUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(id: string) {
    if (!id) {
      throw new Error("ID guru wajib ditentukan");
    }
    return this.teacherRepository.delete(id);
  }
}
