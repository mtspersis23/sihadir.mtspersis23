"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/src/common/lib/prisma";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

const SETTING_KEY = "ATTENDANCE_TOLERANCE_MINUTES";
const DEFAULT_TOLERANCE = 15;

/**
 * Get current attendance tolerance in minutes
 */
export async function getAttendanceToleranceAction(): Promise<{ success: boolean; minutes: number }> {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    const minutes = setting ? parseInt(setting.value, 10) : DEFAULT_TOLERANCE;
    return {
      success: true,
      minutes: isNaN(minutes) ? DEFAULT_TOLERANCE : minutes,
    };
  } catch (error) {
    console.error("Error fetching attendance tolerance setting:", error);
    return {
      success: true,
      minutes: DEFAULT_TOLERANCE,
    };
  }
}

/**
 * Update attendance tolerance in minutes (Admin & Curriculum only)
 */
export async function updateAttendanceToleranceAction(minutes: number): Promise<{ success: boolean; error?: string }> {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return { success: false, error: "Sesi tidak valid." };
    }

    const { role } = sessionRes.data.user;
    if (role !== "ADMIN" && role !== "CURRICULUM") {
      return { success: false, error: "Hanya Admin dan Kurikulum yang berhak mengubah toleransi waktu." };
    }

    if (minutes < 1 || minutes > 60) {
      return { success: false, error: "Toleransi waktu harus antara 1 sampai 60 menit." };
    }

    await prisma.systemSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: String(minutes) },
      create: { key: SETTING_KEY, value: String(minutes) },
    });

    revalidatePath("/attendance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui toleransi waktu.",
    };
  }
}
