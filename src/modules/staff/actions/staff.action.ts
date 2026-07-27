"use server";

import { revalidatePath } from "next/cache";
import { StaffRepository } from "../repositories/staff.repository";
import { CreateStaffUseCase } from "../use-cases/create-staff.use-case";
import { UpdateStaffUseCase } from "../use-cases/update-staff.use-case";
import { DeleteStaffUseCase } from "../use-cases/delete-staff.use-case";
import { CreateStaffInput, UpdateStaffInput } from "../schemas/staff.schema";

const repo = new StaffRepository();
const createUseCase = new CreateStaffUseCase(repo);
const updateUseCase = new UpdateStaffUseCase(repo);
const deleteUseCase = new DeleteStaffUseCase(repo);

export async function getStaffsAction() {
  try {
    const staffs = await repo.findAll();
    return { success: true, data: staffs };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function createStaffAction(input: CreateStaffInput) {
  try {
    const staff = await createUseCase.execute(input);
    revalidatePath("/staff");
    return { success: true, data: staff };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function updateStaffAction(id: string, input: UpdateStaffInput) {
  try {
    const staff = await updateUseCase.execute(id, input);
    revalidatePath("/staff");
    return { success: true, data: staff };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteStaffAction(id: string) {
  try {
    const res = await deleteUseCase.execute(id);
    revalidatePath("/staff");
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
