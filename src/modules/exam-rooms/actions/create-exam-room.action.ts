"use server";

import { revalidatePath } from "next/cache";
import { CreateExamRoomUseCase } from "../use-cases/create-exam-room.use-case";
import { CreateExamRoomInput } from "../schemas/exam-room.schema";

const useCase = new CreateExamRoomUseCase();

export async function createExamRoomAction(input: CreateExamRoomInput) {
  try {
    const data = await useCase.execute(input);
    revalidatePath("/classes");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
