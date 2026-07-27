"use server";

import { revalidatePath } from "next/cache";
import { SettingsRepository } from "../repositories/settings.repository";
import { UpdateSettingsUseCase } from "../use-cases/update-settings.use-case";
import { UpdateSettingsInput } from "../schemas/settings.schema";

const repo = new SettingsRepository();
const updateUseCase = new UpdateSettingsUseCase(repo);

export async function getSettingsAction() {
  try {
    const settings = await repo.getSettings();
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function updateSettingsAction(input: UpdateSettingsInput) {
  try {
    const settings = await updateUseCase.execute(input);
    revalidatePath("/dashboard/settings");
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
