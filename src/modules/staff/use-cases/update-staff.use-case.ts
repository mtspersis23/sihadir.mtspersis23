import bcrypt from "bcrypt";
import { StaffRepository } from "../repositories/staff.repository";
import { UpdateStaffSchema, UpdateStaffInput } from "../schemas/staff.schema";

export class UpdateStaffUseCase {
  constructor(private repo = new StaffRepository()) {}

  async execute(id: string, input: UpdateStaffInput) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Data staff tidak ditemukan.");
    }

    const result = UpdateStaffSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, gender, phone, roleName, nip, teacherId, email, password, role } = result.data;

    // 1. Verify NIP uniqueness with other records
    if (nip && nip !== existing.nip) {
      const duplicate = await this.repo.findByNip(nip);
      if (duplicate) {
        throw new Error(`Staff dengan NIP "${nip}" sudah terdaftar.`);
      }
    }

    // 2. Verify Teacher links uniqueness
    if (teacherId && teacherId !== existing.teacherId) {
      const duplicateLink = await this.repo.findByTeacherId(teacherId);
      if (duplicateLink) {
        throw new Error("Guru ini sudah memiliki rangkap jabatan sebagai Staff.");
      }
    }

    // 3. Handle user account updates
    let userData = undefined;
    if (email) {
      if (!existing.user || existing.user.email !== email) {
        const existingEmail = await this.repo.findUserByEmail(email);
        if (existingEmail) {
          throw new Error("Email sudah terdaftar");
        }
      }

      let passwordHash = undefined;
      if (password) {
        passwordHash = await bcrypt.hash(password, 10);
      }

      userData = {
        email,
        passwordHash,
        role: role || "STAFF",
      };
    }

    return this.repo.update(id, {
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
