"use server";

import { revalidatePath } from "next/cache";
import { TeacherRepository } from "../repositories/teacher.repository";
import { CreateTeacherUseCase } from "../use-cases/create-teacher.use-case";
import { UpdateTeacherUseCase } from "../use-cases/update-teacher.use-case";
import { DeleteTeacherUseCase } from "../use-cases/delete-teacher.use-case";
import { GetTeachersUseCase } from "../use-cases/get-teachers.use-case";
import { RestoreTeacherUseCase } from "../use-cases/restore-teacher.use-case";
import { ImportTeachersUseCase, ImportTeacherItem } from "../use-cases/import-teachers.use-case";
import { HardDeleteTeacherUseCase } from "../use-cases/hard-delete-teacher.use-case";
import { CreateTeacherInput, UpdateTeacherInput } from "../schemas/teacher.schema";

const teacherRepository = new TeacherRepository();
const createTeacherUseCase = new CreateTeacherUseCase(teacherRepository);
const updateTeacherUseCase = new UpdateTeacherUseCase(teacherRepository);
const deleteTeacherUseCase = new DeleteTeacherUseCase(teacherRepository);
const getTeachersUseCase = new GetTeachersUseCase(teacherRepository);
const restoreTeacherUseCase = new RestoreTeacherUseCase(teacherRepository);
const importTeachersUseCase = new ImportTeachersUseCase(teacherRepository);
const hardDeleteTeacherUseCase = new HardDeleteTeacherUseCase();

export async function getTeachersAction(includeDeleted: boolean = false, includePlaceholders: boolean = true) {
  try {
    const teachers = await getTeachersUseCase.execute(includeDeleted, includePlaceholders);
    return {
      success: true,
      data: JSON.parse(JSON.stringify(teachers)), // Safely serialize for Next.js Server Actions
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data guru",
    };
  }
}

export async function createTeacherAction(input: CreateTeacherInput) {
  try {
    const teacher = await createTeacherUseCase.execute(input);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(teacher)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat data guru",
    };
  }
}

export async function updateTeacherAction(input: UpdateTeacherInput) {
  try {
    const teacher = await updateTeacherUseCase.execute(input);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(teacher)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengubah data guru",
    };
  }
}

export async function deleteTeacherAction(id: string) {
  try {
    await deleteTeacherUseCase.execute(id);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus data guru",
    };
  }
}

export async function hardDeleteTeacherAction(id: string) {
  try {
    await hardDeleteTeacherUseCase.execute(id);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus permanen data guru",
    };
  }
}

export async function restoreTeacherAction(id: string) {
  try {
    const res = await restoreTeacherUseCase.execute(id);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(res)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memulihkan data guru",
    };
  }
}

export async function importTeachersAction(items: ImportTeacherItem[]) {
  try {
    const results = await importTeachersUseCase.execute(items);
    revalidatePath("/teachers");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(results)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengimpor data guru",
    };
  }
}
