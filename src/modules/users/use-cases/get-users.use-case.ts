import { UserManagementRepository } from "../repositories/user-management.repository";

export class GetUsersUseCase {
  constructor(private repo = new UserManagementRepository()) {}

  async execute() {
    return this.repo.findAll();
  }
}
