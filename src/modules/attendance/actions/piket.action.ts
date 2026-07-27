"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { SubmitTeacherAbsenceUseCase } from "../use-cases/submit-teacher-absence.use-case";
import { GetPiketMonitoringListUseCase } from "../use-cases/get-piket-monitoring-list.use-case";
import { SaveMonitoringLogUseCase } from "../use-cases/save-monitoring-log.use-case";
import { TeacherAbsenceInput } from "../schemas/piket.schema";

const submitTeacherAbsenceUseCase = new SubmitTeacherAbsenceUseCase();
const getPiketMonitoringListUseCase = new GetPiketMonitoringListUseCase();
const saveMonitoringLogUseCase = new SaveMonitoringLogUseCase();

export async function submitTeacherAbsenceAction(input: TeacherAbsenceInput) {
  try {
    const task = await submitTeacherAbsenceUseCase.execute(input);
    revalidatePath("/attendance");
    revalidatePath("/dashboard/piket");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(task)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengajukan izin guru.",
    };
  }
}

export async function getPiketMonitoringListAction(dateString?: string) {
  try {
    const date = dateString ? new Date(dateString) : new Date();
    const data = await getPiketMonitoringListUseCase.execute(date);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memuat daftar monitoring piket.",
    };
  }
}

export async function saveMonitoringLogAction(params: {
  dailyAssignmentId: string;
  notes: string;
  isCompleted: boolean;
}) {
  try {
    // Resolve current session to get piketTeacherId
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi Anda telah berakhir. Silakan login kembali.",
      };
    }

    const teacherId = sessionRes.data.teacher?.id;
    if (!teacherId) {
      return {
        success: false,
        error: "Akun Anda tidak memiliki profil Guru. Hanya akun Guru/Asatidz yang dapat mengisi log pemantauan piket.",
      };
    }

    const log = await saveMonitoringLogUseCase.execute({
      dailyAssignmentId: params.dailyAssignmentId,
      piketTeacherId: teacherId,
      notes: params.notes,
      isCompleted: params.isCompleted,
    });

    revalidatePath("/attendance");
    revalidatePath("/dashboard/piket");

    return {
      success: true,
      data: JSON.parse(JSON.stringify(log)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menyimpan catatan pemantauan piket.",
    };
  }
}

import { prisma } from "@/src/common/lib/prisma";

export async function checkPiketCheckedInAction() {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi tidak valid atau telah berakhir.",
      };
    }

    const { user, teacher } = sessionRes.data;
    
    // Exempt ADMIN and CURRICULUM roles from the gate checks
    const isExempt = user.role === "ADMIN" || user.role === "CURRICULUM";
    if (isExempt) {
      return {
        success: true,
        checkedIn: true,
        isExempt: true,
      };
    }

    const teacherId = teacher?.id;
    if (!teacherId) {
      return {
        success: true,
        checkedIn: false,
        isExempt: false,
        error: "Akun Anda tidak memiliki profil Guru/Staf yang terhubung.",
      };
    }

    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await prisma.dailyTeacherAttendance.findFirst({
      where: {
        teacherId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    const isCheckedIn = attendance
      ? attendance.status === "PRESENT" || attendance.status === "LATE"
      : false;

    return {
      success: true,
      checkedIn: isCheckedIn,
      isExempt: false,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memverifikasi status kehadiran piket.",
    };
  }
}
