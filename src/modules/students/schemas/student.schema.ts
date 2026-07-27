import { z } from "zod";

export const CreateStudentSchema = z.object({
  nis: z.string().nullable().optional().or(z.literal("")),
  name: z.string().min(3, "Nama minimal 3 karakter"),
  gender: z.enum(["MALE", "FEMALE"]),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  classId: z.string().nullable().optional().or(z.literal("")),
  nisn: z.string().nullable().optional().or(z.literal("")),
  birthPlace: z.string().nullable().optional().or(z.literal("")),
  birthDate: z.string().nullable().optional().or(z.literal("")),
  nik: z.string().nullable().optional().or(z.literal("")),
  phone: z.string().nullable().optional().or(z.literal("")),
  fatherName: z.string().nullable().optional().or(z.literal("")),
  motherName: z.string().nullable().optional().or(z.literal("")),
  parentPhone: z.string().nullable().optional().or(z.literal("")),
});

export const UpdateStudentSchema = CreateStudentSchema.extend({
  id: z.string(),
});

export type CreateStudentInput = z.infer<typeof CreateStudentSchema>;
export type UpdateStudentInput = z.infer<typeof UpdateStudentSchema>;
