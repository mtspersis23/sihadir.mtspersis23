import { ExamRoomRepository } from "../repositories/exam-room.repository";

export class GetExamRoomsUseCase {
  constructor(private repo = new ExamRoomRepository()) {}

  async execute() {
    return this.repo.findAll();
  }
}
