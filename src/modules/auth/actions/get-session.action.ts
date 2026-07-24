"use server";

import { cookies } from "next/headers";
import { GetCurrentSessionUseCase } from "../use-cases/get-current-session.use-case";

const getCurrentSessionUseCase = new GetCurrentSessionUseCase();

export async function getCurrentSessionAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const session = await getCurrentSessionUseCase.execute(token);

    if (!session) {
      return {
        success: false,
        error: "Session tidak valid atau kedaluwarsa.",
      };
    }

    return {
      success: true,
      data: session,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memverifikasi session.",
    };
  }
}
