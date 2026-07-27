import { ExamRoomRepository } from "../repositories/exam-room.repository";
import { CreateExamRoomSchema, CreateExamRoomInput } from "../schemas/exam-room.schema";

export class CreateExamRoomUseCase {
  constructor(private repo = new ExamRoomRepository()) {}

  async execute(input: CreateExamRoomInput) {
    const result = CreateExamRoomSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, capacity, description } = result.data;

    // Check name uniqueness
    const existing = await this.repo.findByName(name);
    if (existing) {
      throw new Error(`Ruang ujian dengan nama "${name}" sudah terdaftar.`);
    }

    return this.repo.create({ name, capacity, description });
  }
}
