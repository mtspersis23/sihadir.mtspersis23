import bcrypt from "bcrypt";
import { StaffRepository } from "../repositories/staff.repository";
import { CreateStaffSchema, CreateStaffInput } from "../schemas/staff.schema";
import { TeacherRepository } from "@/src/modules/teachers/repositories/teacher.repository";

export class CreateStaffUseCase {
  constructor(
    private repo = new StaffRepository(),
    private teacherRepo = new TeacherRepository()
  ) {}

  async execute(input: CreateStaffInput) {
    const result = CreateStaffSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, gender, phone, roleName, nip, teacherId, email, password, role } = result.data;

    // 1. Verify NIP uniqueness
    if (nip) {
      const existingNip = await this.repo.findByNip(nip);
      if (existingNip) {
        throw new Error(`Staff dengan NIP "${nip}" sudah terdaftar.`);
      }
    }

    // 2. Verify Teacher dual-role linking rules
    if (teacherId) {
      const existingLink = await this.repo.findByTeacherId(teacherId);
      if (existingLink) {
        throw new Error("Guru ini sudah memiliki rangkap jabatan sebagai Staff.");
      }

      // If linking to a teacher, prefill NIP if not entered
      const teacher = await this.teacherRepo.findById(teacherId);
      if (!teacher) {
        throw new Error("Data guru tidak ditemukan.");
      }
    }

    // 3. Handle user login account creation
    let userData = undefined;
    if (email) {
      const existingEmail = await this.repo.findUserByEmail(email);
      if (existingEmail) {
        throw new Error("Email sudah terdaftar");
      }

      if (!password) {
        throw new Error("Password wajib diisi jika email ditentukan");
      }

      const passwordHash = await bcrypt.hash(password, 10);
      userData = {
        email,
        passwordHash,
        role: role || "STAFF",
      };
    }

    return this.repo.create({
      name,
      gender,
      phone,
      roleName,
      nip,
      teacherId,
      user: userData,
    });
  }
}
