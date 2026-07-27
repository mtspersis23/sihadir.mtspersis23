import bcrypt from "bcrypt";
import { UserManagementRepository } from "../repositories/user-management.repository";
import { CreateUserInput, CreateUserSchema } from "../schemas/user.schema";

export class CreateUserAdminUseCase {
  constructor(private repo = new UserManagementRepository()) {}

  async execute(input: CreateUserInput) {
    const validated = CreateUserSchema.parse(input);

    const existing = await this.repo.findByEmail(validated.email);
    if (existing) {
      throw new Error(`Email ${validated.email} sudah terdaftar.`);
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    return this.repo.create({
      email: validated.email,
      passwordHash,
      role: validated.role,
    });
  }
}
