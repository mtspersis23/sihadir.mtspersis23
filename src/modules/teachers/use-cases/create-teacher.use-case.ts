import bcrypt from "bcrypt";
import { TeacherRepository } from "../repositories/teacher.repository";
import { CreateTeacherSchema, CreateTeacherInput } from "../schemas/teacher.schema";

export class CreateTeacherUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(input: CreateTeacherInput) {
    // 1. Validate Schema
    const result = CreateTeacherSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Check NIP uniqueness
    if (data.nip) {
      const existingNip = await this.teacherRepository.findByNip(data.nip);
      if (existingNip) {
        throw new Error("NIP sudah terdaftar");
      }
    }

    // 3. Check Email uniqueness and prepare user data
    let userData = undefined;
    if (data.email) {
      const existingEmail = await this.teacherRepository.findUserByEmail(data.email);
      if (existingEmail) {
        throw new Error("Email sudah terdaftar");
      }

      if (!data.password) {
        throw new Error("Password wajib diisi jika email ditentukan");
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      userData = {
        email: data.email,
        passwordHash,
      };
    }

    // 4. Create Teacher
    return this.teacherRepository.create({
      nip: data.nip,
      name: data.name,
      gender: data.gender,
      phone: data.phone,
      status: data.status,
      user: userData,
    });
  }
}
