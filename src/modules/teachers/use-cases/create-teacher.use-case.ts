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

    // 1. Check Email uniqueness and handle restore
    let userData = undefined;
    if (data.email) {
      const existingEmail = await this.teacherRepository.findUserByEmail(data.email);
      if (existingEmail) {
        // Cek apakah user ini terhubung dengan guru yang di-soft-delete
        const deletedTeacher = await this.teacherRepository.findByEmailIncludeDeleted(data.email);
        if (deletedTeacher && deletedTeacher.deletedAt !== null) {
          // Restore dan update biodata terbaru
          return this.teacherRepository.restore(deletedTeacher.id, {
            code: data.code,
            nip: data.nip,
            name: data.name,
            gender: data.gender,
            phone: data.phone,
          });
        }
        throw new Error("Email sudah terdaftar");
      }

      if (!data.password) {
        throw new Error("Password wajib diisi jika email ditentukan");
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      userData = {
        email: data.email,
        passwordHash,
        role: data.role,
      };
    }

    // 2. Check Code uniqueness (only for active/non-deleted teachers, wait, database unique constraint is global, so we check findByCode)
    const existingCode = await this.teacherRepository.findByCode(data.code);
    if (existingCode && existingCode.deletedAt === null) {
      throw new Error("Kode Guru sudah terdaftar");
    }

    // 3. Check NIP uniqueness
    if (data.nip) {
      const existingNip = await this.teacherRepository.findByNip(data.nip);
      if (existingNip && existingNip.deletedAt === null) {
        throw new Error("NIP sudah terdaftar");
      }
    }

    // 4. Create Teacher
    return this.teacherRepository.create({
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
