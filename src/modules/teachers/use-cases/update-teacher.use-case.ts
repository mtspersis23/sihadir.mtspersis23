import bcrypt from "bcrypt";
import { TeacherRepository } from "../repositories/teacher.repository";
import { UpdateTeacherSchema, UpdateTeacherInput } from "../schemas/teacher.schema";

export class UpdateTeacherUseCase {
  constructor(private teacherRepository: TeacherRepository) {}

  async execute(input: UpdateTeacherInput) {
    // 1. Validate Schema
    const result = UpdateTeacherSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const data = result.data;

    // 2. Find teacher
    const teacher = await this.teacherRepository.findById(data.id);
    if (!teacher) {
      throw new Error("Guru tidak ditemukan");
    }

    // 2.5. Check Code uniqueness if modified
    if (data.code !== teacher.code) {
      const existingCode = await this.teacherRepository.findByCode(data.code);
      if (existingCode) {
        throw new Error("Kode Guru sudah terdaftar");
      }
    }

    // 3. Check NIP uniqueness if modified
    if (data.nip && data.nip !== teacher.nip) {
      const existingNip = await this.teacherRepository.findByNip(data.nip);
      if (existingNip) {
        throw new Error("NIP sudah terdaftar");
      }
    }

    // 4. Check Email uniqueness and update user info
    let userData = undefined;
    if (data.email) {
      // If email has changed or is new
      if (!teacher.user || teacher.user.email !== data.email) {
        const existingEmail = await this.teacherRepository.findUserByEmail(data.email);
        if (existingEmail) {
          throw new Error("Email sudah terdaftar");
        }
      }

      let passwordHash = undefined;
      if (data.password) {
        passwordHash = await bcrypt.hash(data.password, 10);
      }

      userData = {
        email: data.email,
        passwordHash,
        role: data.role,
      };
    }

    // 5. Update Teacher
    return this.teacherRepository.update(data.id, {
      code: data.code,
      nip: data.nip,
      name: data.name,
      gender: data.gender,
      phone: data.phone,
      status: data.status,
      user: userData,
    });
  }
}
