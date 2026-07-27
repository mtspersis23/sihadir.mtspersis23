"use server";

import { revalidatePath } from "next/cache";
import { CreateScheduleUseCase } from "../use-cases/create-schedule.use-case";
import { UpdateScheduleUseCase } from "../use-cases/update-schedule.use-case";
import { DeleteScheduleUseCase } from "../use-cases/delete-schedule.use-case";
import { GetSchedulesUseCase } from "../use-cases/get-schedules.use-case";
import { GenerateDailyAssignmentsUseCase } from "../use-cases/generate-daily-assignments.use-case";
import { CreateScheduleInput, UpdateScheduleInput } from "../schemas/schedule.schema";
import { ImportSchedulesUseCase } from "../use-cases/import-schedules.use-case";
import { ImportScheduleRowInput } from "../schemas/import-schedule.schema";
import { DayOfWeek } from "@prisma/client";
import { SavePiketScheduleUseCase } from "../use-cases/save-piket-schedule.use-case";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

import { SubjectRepository } from "../repositories/subject.repository";
import { PeriodRepository } from "../repositories/period.repository";
import { CreatePeriodUseCase } from "../use-cases/create-period.use-case";
import { UpdatePeriodUseCase } from "../use-cases/update-period.use-case";
import { DeletePeriodUseCase } from "../use-cases/delete-period.use-case";
import { PeriodInput } from "../schemas/period.schema";

const createScheduleUseCase = new CreateScheduleUseCase();
const updateScheduleUseCase = new UpdateScheduleUseCase();
const deleteScheduleUseCase = new DeleteScheduleUseCase();
const getSchedulesUseCase = new GetSchedulesUseCase();
const generateDailyAssignmentsUseCase = new GenerateDailyAssignmentsUseCase();
const importSchedulesUseCase = new ImportSchedulesUseCase();
const subjectRepository = new SubjectRepository();
const periodRepository = new PeriodRepository();
const createPeriodUseCase = new CreatePeriodUseCase(periodRepository);
const updatePeriodUseCase = new UpdatePeriodUseCase(periodRepository);
const deletePeriodUseCase = new DeletePeriodUseCase(periodRepository);
const savePiketScheduleUseCase = new SavePiketScheduleUseCase();

export async function getSchedulesAction(scheduleSetId?: string | null) {
  try {
    const data = await getSchedulesUseCase.execute(scheduleSetId);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data jadwal",
    };
  }
}

export async function createScheduleAction(input: CreateScheduleInput) {
  try {
    const schedule = await createScheduleUseCase.execute(input);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(schedule)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat jadwal pelajaran",
    };
  }
}

export async function updateScheduleAction(id: string, input: UpdateScheduleInput) {
  try {
    const schedule = await updateScheduleUseCase.execute(id, input);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(schedule)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui jadwal pelajaran",
    };
  }
}

export async function deleteScheduleAction(id: string) {
  try {
    await deleteScheduleUseCase.execute(id);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus jadwal pelajaran",
    };
  }
}

export async function generateDailyAssignmentsAction(dateString: string) {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error("Format tanggal tidak valid.");
    }
    const result = await generateDailyAssignmentsUseCase.execute(date);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: result,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat Daily Assignment",
    };
  }
}

export async function getSubjectsAction() {
  try {
    const subjects = await subjectRepository.findAll();
    return {
      success: true,
      data: JSON.parse(JSON.stringify(subjects)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data mata pelajaran",
    };
  }
}

export async function getPeriodsAction(scheduleSetId?: string) {
  try {
    const periods = await periodRepository.findAll(scheduleSetId);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(periods)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data jam pelajaran",
    };
  }
}

export async function createPeriodAction(input: PeriodInput) {
  try {
    const period = await createPeriodUseCase.execute(input);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(period)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat Jam Pelajaran",
    };
  }
}

export async function updatePeriodAction(id: string, input: PeriodInput) {
  try {
    const period = await updatePeriodUseCase.execute(id, input);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(period)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui Jam Pelajaran",
    };
  }
}

export async function deletePeriodAction(id: string) {
  try {
    const res = await deletePeriodUseCase.execute(id);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      message: res.message,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus Jam Pelajaran",
    };
  }
}

export async function importSchedulesAction(input: {
  classId: string;
  scheduleSetId: string;
  items: ImportScheduleRowInput[];
  replaceExisting: boolean;
  dryRun?: boolean;
}) {
  try {
    const result = await importSchedulesUseCase.execute(input);
    revalidatePath("/dashboard/schedules");
    return {
      success: true,
      data: result,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengimpor jadwal pelajaran",
    };
  }
}

export async function savePiketScheduleAction(
  scheduleSetId: string,
  dayOfWeek: DayOfWeek,
  teacherId: string
) {
  try {
    const sessionRes = await getCurrentSessionAction();
    if (!sessionRes.success || !sessionRes.data) {
      return {
        success: false,
        error: "Sesi tidak valid atau telah berakhir. Silakan login kembali.",
      };
    }

    const { user } = sessionRes.data;
    const isAuthorized = user.role === "ADMIN" || user.role === "CURRICULUM";
    if (!isAuthorized) {
      return {
        success: false,
        error: "Anda tidak memiliki hak akses untuk mengelola jadwal piket.",
      };
    }

    const result = await savePiketScheduleUseCase.execute({
      scheduleSetId,
      dayOfWeek,
      teacherId,
    });

    revalidatePath("/dashboard/schedules");
    revalidatePath("/dashboard/piket");

    return {
      success: true,
      data: JSON.parse(JSON.stringify(result)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menyimpan jadwal piket harian.",
    };
  }
}


