import { ClassRepository } from "../repositories/class.repository";

export class DeleteClassUseCase {
  constructor(private classRepository: ClassRepository) {}

  async execute(id: string) {
    if (!id) {
      throw new Error("ID kelas wajib ditentukan");
    }
    return this.classRepository.delete(id);
  }
}
