"use server";

import { revalidatePath } from "next/cache";
import { ClassRepository } from "../repositories/class.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { CreateClassUseCase } from "../use-cases/create-class.use-case";
import { UpdateClassUseCase } from "../use-cases/update-class.use-case";
import { DeleteClassUseCase } from "../use-cases/delete-class.use-case";
import { GetClassesUseCase } from "../use-cases/get-classes.use-case";
import { CreateClassInput, UpdateClassInput } from "../schemas/class.schema";

const classRepository = new ClassRepository();
const academicCycleRepository = new AcademicCycleRepository();
const createClassUseCase = new CreateClassUseCase(classRepository, academicCycleRepository);
const updateClassUseCase = new UpdateClassUseCase(classRepository);
const deleteClassUseCase = new DeleteClassUseCase(classRepository);
const getClassesUseCase = new GetClassesUseCase(classRepository, academicCycleRepository);

export async function getClassesAction() {
  try {
    const classes = await getClassesUseCase.execute();
    return {
      success: true,
      data: JSON.parse(JSON.stringify(classes)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data kelas",
    };
  }
}

export async function createClassAction(input: CreateClassInput) {
  try {
    const cls = await createClassUseCase.execute(input);
    revalidatePath("/classes");
    revalidatePath("/students");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(cls)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat kelas baru",
    };
  }
}

export async function updateClassAction(input: UpdateClassInput) {
  try {
    const cls = await updateClassUseCase.execute(input);
    revalidatePath("/classes");
    revalidatePath("/students");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(cls)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui data kelas",
    };
  }
}

export async function deleteClassAction(id: string) {
  try {
    await deleteClassUseCase.execute(id);
    revalidatePath("/classes");
    revalidatePath("/students");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus data kelas",
    };
  }
}
