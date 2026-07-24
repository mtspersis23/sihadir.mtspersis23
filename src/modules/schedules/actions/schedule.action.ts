"use server";

import { revalidatePath } from "next/cache";
import { CreateScheduleUseCase } from "../use-cases/create-schedule.use-case";
import { UpdateScheduleUseCase } from "../use-cases/update-schedule.use-case";
import { DeleteScheduleUseCase } from "../use-cases/delete-schedule.use-case";
import { GetSchedulesUseCase } from "../use-cases/get-schedules.use-case";
import { GenerateDailyAssignmentsUseCase } from "../use-cases/generate-daily-assignments.use-case";
import { CreateScheduleInput, UpdateScheduleInput } from "../schemas/schedule.schema";

import { SubjectRepository } from "../repositories/subject.repository";
import { PeriodRepository } from "../repositories/period.repository";

const createScheduleUseCase = new CreateScheduleUseCase();
const updateScheduleUseCase = new UpdateScheduleUseCase();
const deleteScheduleUseCase = new DeleteScheduleUseCase();
const getSchedulesUseCase = new GetSchedulesUseCase();
const generateDailyAssignmentsUseCase = new GenerateDailyAssignmentsUseCase();
const subjectRepository = new SubjectRepository();
const periodRepository = new PeriodRepository();

export async function getSchedulesAction() {
  try {
    const data = await getSchedulesUseCase.execute();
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

export async function getPeriodsAction() {
  try {
    const periods = await periodRepository.findAll();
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

