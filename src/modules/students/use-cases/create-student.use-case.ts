import { StudentRepository } from "../repositories/student.repository";
import { CreateStudentSchema, CreateStudentInput } from "../schemas/student.schema";

export class CreateStudentUseCase {
  constructor(private studentRepository: StudentRepository) {}

  async execute(input: CreateStudentInput) {
    // 1. Validate Schema
    const result = CreateStudentSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Check NIS uniqueness
    const existingNis = await this.studentRepository.findByNis(data.nis);
    if (existingNis) {
      throw new Error("NIS sudah terdaftar");
    }

    // 3. Create Student
    return this.studentRepository.create({
      nis: data.nis,
      name: data.name,
      gender: data.gender,
      status: data.status,
      classId: data.classId,
    });
  }
}
