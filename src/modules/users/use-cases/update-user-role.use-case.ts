import { UserManagementRepository } from "../repositories/user-management.repository";
import { UpdateUserRoleInput, UpdateUserRoleSchema } from "../schemas/user.schema";

export class UpdateUserRoleUseCase {
  constructor(private repo = new UserManagementRepository()) {}

  async execute(input: UpdateUserRoleInput) {
    const validated = UpdateUserRoleSchema.parse(input);
    return this.repo.updateRole(validated.id, validated.role);
  }
}
