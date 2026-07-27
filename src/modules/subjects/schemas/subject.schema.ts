import { z } from "zod";

export const CreateSubjectSchema = z.object({
  code: z
    .string()
    .min(1, "Kode mata pelajaran minimal 1 karakter")
    .max(10, "Kode mata pelajaran maksimal 10 karakter")
    .transform((val) => val.toUpperCase().trim()),
  name: z
    .string()
    .min(3, "Nama mata pelajaran minimal 3 karakter")
    .max(100, "Nama mata pelajaran maksimal 100 karakter")
    .transform((val) => val.trim()),
  description: z
    .string()
    .max(200, "Deskripsi maksimal 200 karakter")
    .optional()
    .nullable()
    .transform((val) => val ? val.trim() : null),
  isNonKbm: z
    .boolean()
    .optional()
    .default(false),
});

export const UpdateSubjectSchema = CreateSubjectSchema;

export type CreateSubjectInput = z.infer<typeof CreateSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof UpdateSubjectSchema>;
