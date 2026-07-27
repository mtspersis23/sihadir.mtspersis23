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

    // 2. Check NIS uniqueness if provided
    if (data.nis && data.nis.trim() !== "") {
      const existingNis = await this.studentRepository.findByNis(data.nis);
      if (existingNis) {
        throw new Error("NIS sudah terdaftar");
      }
    }

    // 3. Create Student
    return this.studentRepository.create({
      nis: data.nis || null,
      name: data.name,
      gender: data.gender,
      status: data.status,
      classId: data.classId,
      nisn: data.nisn || null,
      birthPlace: data.birthPlace || null,
      birthDate: data.birthDate ? new Date(data.birthDate) : null,
      nik: data.nik || null,
      phone: data.phone || null,
      fatherName: data.fatherName || null,
      motherName: data.motherName || null,
      parentPhone: data.parentPhone || null,
    });
  }
}
