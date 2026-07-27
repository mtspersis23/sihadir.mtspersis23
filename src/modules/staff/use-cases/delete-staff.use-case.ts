import { StaffRepository } from "../repositories/staff.repository";

export class DeleteStaffUseCase {
  constructor(private repo = new StaffRepository()) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Data staff tidak ditemukan.");
    }

    await this.repo.delete(id);
    return { success: true, message: `Data staff "${existing.name}" berhasil dihapus.` };
  }
}
