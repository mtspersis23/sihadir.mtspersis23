"use server";

import { revalidatePath } from "next/cache";
import { AcademicEventRepository } from "../repositories/academic-event.repository";
import { CreateAcademicEventUseCase } from "../use-cases/create-academic-event.use-case";
import { UpdateAcademicEventUseCase } from "../use-cases/update-academic-event.use-case";
import { DeleteAcademicEventUseCase } from "../use-cases/delete-academic-event.use-case";
import {
  CreateAcademicEventInput,
  UpdateAcademicEventInput,
} from "../schemas/academic-event.schema";

const repo = new AcademicEventRepository();
const createUseCase = new CreateAcademicEventUseCase(repo);
const updateUseCase = new UpdateAcademicEventUseCase(repo);
const deleteUseCase = new DeleteAcademicEventUseCase(repo);

import { SaveBatchAcademicEventsUseCase, BatchSaveInput } from "../use-cases/save-batch-academic-events.use-case";
import { DeleteBatchAcademicEventsUseCase } from "../use-cases/delete-batch-academic-events.use-case";

const saveBatchUseCase = new SaveBatchAcademicEventsUseCase();
const deleteBatchUseCase = new DeleteBatchAcademicEventsUseCase();

export async function createAcademicEventAction(input: CreateAcademicEventInput) {
  try {
    const event = await createUseCase.execute(input);
    revalidatePath("/dashboard/calendar");
    revalidatePath("/attendance");
    return { success: true, data: event };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function updateAcademicEventAction(
  id: string,
  input: UpdateAcademicEventInput
) {
  try {
    const event = await updateUseCase.execute(id, input);
    revalidatePath("/dashboard/calendar");
    revalidatePath("/attendance");
    return { success: true, data: event };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteAcademicEventAction(id: string) {
  try {
    const result = await deleteUseCase.execute(id);
    revalidatePath("/dashboard/calendar");
    revalidatePath("/attendance");
    return { success: true, message: result.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function getAcademicEventsAction() {
  try {
    const events = await repo.findAll();
    return { success: true, data: events };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function saveBatchAcademicEventsAction(input: BatchSaveInput) {
  try {
    const result = await saveBatchUseCase.execute(input);
    revalidatePath("/dashboard/calendar");
    revalidatePath("/attendance");
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteBatchAcademicEventsAction(dates: string[]) {
  try {
    const result = await deleteBatchUseCase.execute(dates);
    revalidatePath("/dashboard/calendar");
    revalidatePath("/attendance");
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
