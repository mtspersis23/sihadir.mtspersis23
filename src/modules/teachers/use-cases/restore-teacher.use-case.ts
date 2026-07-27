import { TeacherRepository } from "../repositories/teacher.repository";

export class RestoreTeacherUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(id: string) {
    if (!id) {
      throw new Error("ID guru wajib ditentukan");
    }

    const teacher = await this.teacherRepository.findById(id);
    if (!teacher) {
      throw new Error("Guru tidak ditemukan");
    }

    return this.teacherRepository.restore(id);
  }
}
