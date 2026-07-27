"use server";

import { revalidatePath } from "next/cache";
import { StudentRepository } from "../repositories/student.repository";
import { CreateStudentUseCase } from "../use-cases/create-student.use-case";
import { UpdateStudentUseCase } from "../use-cases/update-student.use-case";
import { DeleteStudentUseCase } from "../use-cases/delete-student.use-case";
import { GetStudentsUseCase } from "../use-cases/get-students.use-case";
import { ImportStudentsUseCase, ImportStudentItem } from "../use-cases/import-students.use-case";
import { CreateStudentInput, UpdateStudentInput } from "../schemas/student.schema";

const studentRepository = new StudentRepository();
const createStudentUseCase = new CreateStudentUseCase(studentRepository);
const updateStudentUseCase = new UpdateStudentUseCase(studentRepository);
const deleteStudentUseCase = new DeleteStudentUseCase(studentRepository);
const getStudentsUseCase = new GetStudentsUseCase(studentRepository);
const importStudentsUseCase = new ImportStudentsUseCase(studentRepository);

export async function getStudentsAction() {
  try {
    const students = await getStudentsUseCase.execute();
    return {
      success: true,
      data: JSON.parse(JSON.stringify(students)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data siswa",
    };
  }
}

export async function createStudentAction(input: CreateStudentInput) {
  try {
    const student = await createStudentUseCase.execute(input);
    revalidatePath("/students");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(student)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat data siswa",
    };
  }
}

export async function updateStudentAction(input: UpdateStudentInput) {
  try {
    const student = await updateStudentUseCase.execute(input);
    revalidatePath("/students");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(student)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengubah data siswa",
    };
  }
}

export async function deleteStudentAction(id: string) {
  try {
    await deleteStudentUseCase.execute(id);
    revalidatePath("/students");
    revalidatePath("/classes");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus data siswa",
    };
  }
}

export async function importStudentsAction(items: ImportStudentItem[]) {
  try {
    const results = await importStudentsUseCase.execute(items);
    revalidatePath("/students");
    revalidatePath("/classes");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(results)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengimpor data siswa",
    };
  }
}

export async function deleteStudentsAction(ids: string[]) {
  try {
    await studentRepository.deleteMany(ids);
    revalidatePath("/students");
    revalidatePath("/classes");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus data siswa terpilih",
    };
  }
}
