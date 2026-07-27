"use server";

import { revalidatePath } from "next/cache";
import { UpdateExamRoomUseCase } from "../use-cases/update-exam-room.use-case";
import { UpdateExamRoomInput } from "../schemas/exam-room.schema";

const useCase = new UpdateExamRoomUseCase();

export async function updateExamRoomAction(id: string, input: UpdateExamRoomInput) {
  try {
    const data = await useCase.execute(id, input);
    revalidatePath("/classes");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
