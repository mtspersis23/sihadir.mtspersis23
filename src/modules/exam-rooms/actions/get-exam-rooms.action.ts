"use server";

import { ExamRoomRepository } from "../repositories/exam-room.repository";

const repo = new ExamRoomRepository();

export async function getExamRoomsAction() {
  try {
    const data = await repo.findAll();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
