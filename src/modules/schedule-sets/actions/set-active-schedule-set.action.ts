"use server";

import { revalidatePath } from "next/cache";
import { SetActiveScheduleSetUseCase } from "../use-cases/set-active-schedule-set.use-case";

const useCase = new SetActiveScheduleSetUseCase();

export async function setActiveScheduleSetAction(id: string, semesterId: string) {
  try {
    const res = await useCase.execute(id, semesterId);
    revalidatePath("/dashboard/schedules");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
