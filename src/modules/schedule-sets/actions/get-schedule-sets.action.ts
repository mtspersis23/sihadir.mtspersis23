"use server";

import { GetScheduleSetsUseCase } from "../use-cases/get-schedule-sets.use-case";

const useCase = new GetScheduleSetsUseCase();

export async function getScheduleSetsAction(semesterId: string) {
  try {
    const data = await useCase.execute(semesterId);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
