"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { GetDailyStudentAttendanceUseCase } from "../use-cases/get-daily-student-attendance.use-case";
import { SaveDailyStudentAttendanceUseCase, SaveDailyStudentAttendanceRecordInput } from "../use-cases/save-daily-student-attendance.use-case";

const getDailyStudentAttendanceUseCase = new GetDailyStudentAttendanceUseCase();
const saveDailyStudentAttendanceUseCase = new SaveDailyStudentAttendanceUseCase();

export async function getDailyStudentAttendanceAction(classId: string, dateString: string) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const data = await getDailyStudentAttendanceUseCase.execute({ classId, date: dateString });
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data absensi harian siswa.",
    };
  }
}

export async function saveDailyStudentAttendanceAction(params: {
  classId: string;
  dateString: string;
  records: SaveDailyStudentAttendanceRecordInput[];
}) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const { user, teacher } = sessionRes.data;
    const isAuthorized =
      user.role === "ADMIN" ||
      user.role === "CURRICULUM" ||
      user.role === "STAFF";

    if (!isAuthorized) {
      return {
        success: false,
        error: "Anda tidak memiliki hak akses untuk mencatat absensi harian siswa.",
      };
    }

    const piketTeacherId = teacher?.id || null;

    const data = await saveDailyStudentAttendanceUseCase.execute({
      classId: params.classId,
      date: params.dateString,
      recordedById: piketTeacherId,
      records: params.records,
    });

    revalidatePath("/dashboard/piket/absen-siswa");
    revalidatePath("/dashboard/piket");
    revalidatePath("/attendance");

    return {
      success: true,
      data,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mencatat absensi harian siswa.",
    };
  }
}
