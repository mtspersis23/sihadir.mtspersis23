"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { GetUsersUseCase } from "../use-cases/get-users.use-case";
import { CreateUserAdminUseCase } from "../use-cases/create-user-admin.use-case";
import { UpdateUserRoleUseCase } from "../use-cases/update-user-role.use-case";
import { DeleteUserUseCase } from "../use-cases/delete-user.use-case";
import { CreateUserInput, UpdateUserRoleInput } from "../schemas/user.schema";

const getUsersUseCase = new GetUsersUseCase();
const createUserAdminUseCase = new CreateUserAdminUseCase();
const updateUserRoleUseCase = new UpdateUserRoleUseCase();
const deleteUserUseCase = new DeleteUserUseCase();

async function checkAdminAccess() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    throw new Error("Sesi Anda tidak valid atau telah berakhir.");
  }
  if (sessionRes.data.user.role !== "ADMIN") {
    throw new Error("Akses ditolak. Hanya Administrator yang dapat mengakses menu ini.");
  }
  return sessionRes.data.user;
}

export async function getUsersAction() {
  try {
    await checkAdminAccess();
    const data = await getUsersUseCase.execute();
    return { success: true, data };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengambil data user.",
    };
  }
}

export async function createUserAction(input: CreateUserInput) {
  try {
    await checkAdminAccess();
    const data = await createUserAdminUseCase.execute(input);
    revalidatePath("/dashboard/users");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat user baru.",
    };
  }
}

export async function updateUserRoleAction(input: UpdateUserRoleInput) {
  try {
    const currentUser = await checkAdminAccess();
    if (input.id === currentUser.id) {
      throw new Error("Anda tidak dapat mengubah peran akun Anda sendiri.");
    }
    const data = await updateUserRoleUseCase.execute(input);
    revalidatePath("/dashboard/users");
    return {
      success: true,
      data: JSON.parse(JSON.stringify(data)),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal mengubah peran user.",
    };
  }
}

export async function deleteUserAction(id: string) {
  try {
    const currentUser = await checkAdminAccess();
    if (id === currentUser.id) {
      throw new Error("Anda tidak dapat menghapus akun Anda sendiri.");
    }
    await deleteUserUseCase.execute(id);
    revalidatePath("/dashboard/users");
    return {
      success: true,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus user.",
    };
  }
}
