"use server";

import { revalidatePath } from "next/cache";
import { CreateScheduleSetUseCase } from "../use-cases/create-schedule-set.use-case";
import { CreateScheduleSetInput } from "../schemas/schedule-set.schema";

const useCase = new CreateScheduleSetUseCase();

export async function createScheduleSetAction(input: CreateScheduleSetInput) {
  try {
    const data = await useCase.execute(input);
    revalidatePath("/dashboard/schedules");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
