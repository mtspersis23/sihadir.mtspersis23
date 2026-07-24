"use server";

import { cookies } from "next/headers";
import { UserRepository } from "../repositories/user.repository";
import { LoginUseCase } from "../use-cases/login.use-case";
import { LoginInput } from "../schemas/login.schema";

const userRepository = new UserRepository();
const loginUseCase = new LoginUseCase(userRepository);

export async function loginAction(input: LoginInput) {
  try {
    const { token, user } = await loginUseCase.execute(input);

    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return {
      success: true,
      role: user.role,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Terjadi kesalahan internal",
    };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  return {
    success: true,
  };
}
