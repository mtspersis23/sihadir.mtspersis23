"use server";

import { revalidatePath } from "next/cache";
import { DeleteScheduleSetUseCase } from "../use-cases/delete-schedule-set.use-case";

const useCase = new DeleteScheduleSetUseCase();

export async function deleteScheduleSetAction(id: string) {
  try {
    const res = await useCase.execute(id);
    revalidatePath("/dashboard/schedules");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
