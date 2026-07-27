"use server";

import { revalidatePath } from "next/cache";
import { AcademicYearRepository } from "../repositories/academic-year.repository";
import { CreateAcademicYearUseCase } from "../use-cases/create-academic-year.use-case";
import { SetActiveAcademicYearUseCase } from "../use-cases/set-active-academic-year.use-case";
import { SetActiveSemesterUseCase } from "../use-cases/set-active-semester.use-case";
import { CreateAcademicYearInput } from "../schemas/academic-year.schema";

const repo = new AcademicYearRepository();
const createYearUseCase = new CreateAcademicYearUseCase(repo);
const setActiveYearUseCase = new SetActiveAcademicYearUseCase(repo);
const setActiveSemesterUseCase = new SetActiveSemesterUseCase(repo);

export async function getAcademicCyclesAction() {
  try {
    const cycles = await repo.findAll();
    return { success: true, data: cycles };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function createAcademicYearAction(input: CreateAcademicYearInput) {
  try {
    const year = await createYearUseCase.execute(input);
    revalidatePath("/dashboard/academic-year");
    return { success: true, data: year };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function setActiveAcademicYearAction(id: string) {
  try {
    const year = await setActiveYearUseCase.execute(id);
    revalidatePath("/dashboard/academic-year");
    return { success: true, data: year };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function setActiveSemesterAction(id: string) {
  try {
    const sem = await setActiveSemesterUseCase.execute(id);
    revalidatePath("/dashboard/academic-year");
    return { success: true, data: sem };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
