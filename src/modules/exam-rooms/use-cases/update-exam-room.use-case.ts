import { ExamRoomRepository } from "../repositories/exam-room.repository";
import { UpdateExamRoomSchema, UpdateExamRoomInput } from "../schemas/exam-room.schema";

export class UpdateExamRoomUseCase {
  constructor(private repo = new ExamRoomRepository()) {}

  async execute(id: string, input: UpdateExamRoomInput) {
    const existingRoom = await this.repo.findById(id);
    if (!existingRoom) {
      throw new Error("Ruang ujian tidak ditemukan");
    }

    const result = UpdateExamRoomSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, capacity, description } = result.data;

    // Check name uniqueness
    if (name !== existingRoom.name) {
      const duplicate = await this.repo.findByName(name);
      if (duplicate) {
        throw new Error(`Ruang ujian dengan nama "${name}" sudah terdaftar.`);
      }
    }

    return this.repo.update(id, { name, capacity, description });
  }
}
