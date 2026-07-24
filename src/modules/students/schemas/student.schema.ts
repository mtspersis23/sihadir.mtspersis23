import { z } from "zod";

export const CreateStudentSchema = z.object({
  nis: z.string().min(5, "NIS minimal 5 karakter/digit"),
  name: z.string().min(3, "Nama minimal 3 karakter"),
  gender: z.enum(["MALE", "FEMALE"]),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  classId: z.string().nullable().optional().or(z.literal("")),
});

export const UpdateStudentSchema = CreateStudentSchema.extend({
  id: z.string(),
});

export type CreateStudentInput = z.infer<typeof CreateStudentSchema>;
export type UpdateStudentInput = z.infer<typeof UpdateStudentSchema>;
