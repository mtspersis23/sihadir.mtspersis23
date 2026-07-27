"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { GetDailyTeacherAttendanceListUseCase } from "../use-cases/get-daily-teacher-attendance-list.use-case";
import { RecordDailyTeacherAttendanceUseCase } from "../use-cases/record-daily-teacher-attendance.use-case";
import { RecordDailyAttendanceInput } from "../schemas/daily-attendance.schema";

const getDailyTeacherAttendanceListUseCase = new GetDailyTeacherAttendanceListUseCase();
const recordDailyTeacherAttendanceUseCase = new RecordDailyTeacherAttendanceUseCase();

export async function getDailyTeacherAttendanceListAction(dateString?: string) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const data = await getDailyTeacherAttendanceListUseCase.execute(dateString);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data absensi harian guru.",
    };
  }
}

export async function recordDailyTeacherAttendanceAction(input: RecordDailyAttendanceInput) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const { user, teacher } = sessionRes.data;
    const piketTeacherId = teacher?.id || null;

    if (!piketTeacherId && user.role !== "ADMIN" && user.role !== "CURRICULUM") {
      return {
        success: false,
        error: "Hanya user dengan profil Guru/Staff yang bisa mencatat absen piket.",
      };
    }

    const data = await recordDailyTeacherAttendanceUseCase.execute(input, piketTeacherId);

    revalidatePath("/attendance");
    revalidatePath("/dashboard/piket");
    revalidatePath("/dashboard/piket/absen-guru");

    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mencatat absensi harian guru.",
    };
  }
}
