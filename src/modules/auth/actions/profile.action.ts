"use server";

import { getCurrentSessionAction } from "./get-session.action";
import { ChangePasswordUseCase } from "../use-cases/change-password.use-case";
import { ChangePasswordInput } from "../schemas/profile.schema";

const changePasswordUseCase = new ChangePasswordUseCase();

export async function changePasswordAction(input: ChangePasswordInput) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const userId = sessionRes.data.user.id;
    await changePasswordUseCase.execute(userId, input);

    return {
      success: true,
      message: "Password berhasil diperbarui.",
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui password.",
    };
  }
}
