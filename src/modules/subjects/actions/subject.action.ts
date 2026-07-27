"use server";

import { revalidatePath } from "next/cache";
import { SubjectRepository } from "../repositories/subject.repository";
import { CreateSubjectUseCase } from "../use-cases/create-subject.use-case";
import { UpdateSubjectUseCase } from "../use-cases/update-subject.use-case";
import { DeleteSubjectUseCase } from "../use-cases/delete-subject.use-case";
import { DeleteSubjectsUseCase } from "../use-cases/delete-subjects.use-case";
import { RestoreSubjectUseCase } from "../use-cases/restore-subject.use-case";
import { ImportSubjectsUseCase, ImportSubjectItem } from "../use-cases/import-subjects.use-case";
import { HardDeleteSubjectUseCase } from "../use-cases/hard-delete-subject.use-case";
import { CreateSubjectInput, UpdateSubjectInput } from "../schemas/subject.schema";

const repo = new SubjectRepository();
const createUseCase = new CreateSubjectUseCase(repo);
const updateUseCase = new UpdateSubjectUseCase(repo);
const deleteUseCase = new DeleteSubjectUseCase(repo);
const deleteManyUseCase = new DeleteSubjectsUseCase(repo);
const restoreUseCase = new RestoreSubjectUseCase(repo);
const importUseCase = new ImportSubjectsUseCase(repo);
const hardDeleteUseCase = new HardDeleteSubjectUseCase();

export async function getSubjectsAction(includeDeleted: boolean = false) {
  try {
    const subjects = await repo.findAll(includeDeleted);
    return { success: true, data: subjects };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function createSubjectAction(input: CreateSubjectInput) {
  try {
    const subject = await createUseCase.execute(input);
    revalidatePath("/subjects");
    return { success: true, data: subject };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function updateSubjectAction(id: string, input: UpdateSubjectInput) {
  try {
    const subject = await updateUseCase.execute(id, input);
    revalidatePath("/subjects");
    return { success: true, data: subject };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteSubjectAction(id: string) {
  try {
    const res = await deleteUseCase.execute(id);
    revalidatePath("/subjects");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function hardDeleteSubjectAction(id: string) {
  try {
    const res = await hardDeleteUseCase.execute(id);
    revalidatePath("/subjects");
    return { success: true, message: "Mata pelajaran berhasil dihapus permanen" };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteSubjectsAction(ids: string[]) {
  try {
    const res = await deleteManyUseCase.execute(ids);
    revalidatePath("/subjects");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function restoreSubjectAction(id: string) {
  try {
    const res = await restoreUseCase.execute(id);
    revalidatePath("/subjects");
    return { success: true, message: "Mata pelajaran berhasil diaktifkan kembali", data: res };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function importSubjectsAction(items: ImportSubjectItem[]) {
  try {
    const results = await importUseCase.execute(items);
    revalidatePath("/subjects");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(results)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengimpor data mata pelajaran",
    };
  }
}
