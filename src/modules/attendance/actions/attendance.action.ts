"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { GetTodayAssignmentsUseCase } from "../use-cases/get-today-assignments.use-case";
import { GetAssignmentDetailsUseCase } from "../use-cases/get-assignment-details.use-case";
import { TeacherCheckInUseCase } from "../use-cases/teacher-check-in.use-case";
import { SaveStudentAttendanceUseCase, StudentAttendanceInput } from "../use-cases/save-student-attendance.use-case";

const getTodayAssignmentsUseCase = new GetTodayAssignmentsUseCase();
const getAssignmentDetailsUseCase = new GetAssignmentDetailsUseCase();
const teacherCheckInUseCase = new TeacherCheckInUseCase();
const saveStudentAttendanceUseCase = new SaveStudentAttendanceUseCase();

export async function getTodayAssignmentsAction(dateString?: string) {
  try {
    // 1. Get current session
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const { user, teacher } = sessionRes.data;
    const date = dateString ? new Date(dateString) : new Date();

    const data = await getTodayAssignmentsUseCase.execute({
      teacherId: teacher?.id,
      role: user.role,
      date,
    });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data jadwal hari ini.",
    };
  }
}

export async function getAssignmentDetailsAction(id: string) {
  try {
    const data = await getAssignmentDetailsUseCase.execute(id);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil detail sesi absensi.",
    };
  }
}

export async function teacherCheckInAction(params: {
  dailyAssignmentId: string;
  latitude: number;
  longitude: number;
}) {
  try {
    const result = await teacherCheckInUseCase.execute(params);
    revalidatePath("/attendance");
    return {
      success: true,
      data: result,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal melakukan check-in guru.",
    };
  }
}

export async function saveStudentAttendanceAction(params: {
  dailyAssignmentId: string;
  attendances: StudentAttendanceInput[];
}) {
  try {
    await saveStudentAttendanceUseCase.execute(params);
    revalidatePath("/attendance");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menyimpan absensi siswa.",
    };
  }
}
