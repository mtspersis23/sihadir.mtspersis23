import { UserManagementRepository } from "../repositories/user-management.repository";

export class DeleteUserUseCase {
  constructor(private repo = new UserManagementRepository()) {}

  async execute(id: string) {
    return this.repo.delete(id);
  }
}
