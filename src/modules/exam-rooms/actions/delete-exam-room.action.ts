"use server";

import { revalidatePath } from "next/cache";
import { DeleteExamRoomUseCase } from "../use-cases/delete-exam-room.use-case";

const useCase = new DeleteExamRoomUseCase();

export async function deleteExamRoomAction(id: string) {
  try {
    const res = await useCase.execute(id);
    revalidatePath("/classes");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
