import { z } from "zod";

export const CreateTeacherSchema = z.object({
  nip: z.string().nullable().optional().or(z.literal("")),
  name: z.string().min(3, "Nama minimal 3 karakter"),
  gender: z.enum(["MALE", "FEMALE"]),
  phone: z.string().min(10, "Nomor telepon minimal 10 digit"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  email: z.string().email("Format email tidak valid").nullable().optional().or(z.literal("")),
  password: z.string().min(6, "Password minimal 6 karakter").nullable().optional().or(z.literal("")),
});

export const UpdateTeacherSchema = CreateTeacherSchema.extend({
  id: z.string(),
});

export type CreateTeacherInput = z.infer<typeof CreateTeacherSchema>;
export type UpdateTeacherInput = z.infer<typeof UpdateTeacherSchema>;
