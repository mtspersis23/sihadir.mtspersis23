"use server";

import { revalidatePath } from "next/cache";
import { UpdateScheduleSetUseCase } from "../use-cases/update-schedule-set.use-case";
import { UpdateScheduleSetInput } from "../schemas/schedule-set.schema";

const useCase = new UpdateScheduleSetUseCase();

export async function updateScheduleSetAction(id: string, input: UpdateScheduleSetInput) {
  try {
    const data = await useCase.execute(id, input);
    revalidatePath("/dashboard/schedules");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
