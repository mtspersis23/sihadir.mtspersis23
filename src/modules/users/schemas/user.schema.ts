import { z } from "zod";
import { Role } from "@prisma/client";

export const CreateUserSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.nativeEnum(Role),
});

export const UpdateUserRoleSchema = z.object({
  id: z.string().uuid("ID Pengguna tidak valid"),
  role: z.nativeEnum(Role),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserRoleInput = z.infer<typeof UpdateUserRoleSchema>;
