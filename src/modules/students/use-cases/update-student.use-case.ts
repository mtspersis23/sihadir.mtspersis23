import { StudentRepository } from "../repositories/student.repository";
import { UpdateStudentSchema, UpdateStudentInput } from "../schemas/student.schema";

export class UpdateStudentUseCase {
  constructor(private studentRepository: StudentRepository) {}

  async execute(input: UpdateStudentInput) {
    // 1. Validate Schema
    const result = UpdateStudentSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Find student
    const student = await this.studentRepository.findById(data.id);
    if (!student) {
      throw new Error("Siswa tidak ditemukan");
    }

    // 3. Check NIS uniqueness if modified
    if (data.nis !== student.nis) {
      const existingNis = await this.studentRepository.findByNis(data.nis);
      if (existingNis) {
        throw new Error("NIS sudah terdaftar");
      }
    }

    // 4. Update Student
    return this.studentRepository.update(data.id, {
      nis: data.nis,
      name: data.name,
      gender: data.gender,
      status: data.status,
      classId: data.classId,
    });
  }
}
