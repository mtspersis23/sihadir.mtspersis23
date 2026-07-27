import { z } from "zod";

export const CreateAcademicYearSchema = z.object({
  name: z
    .string()
    .min(9, "Format Tahun Akademik harus YYYY/YYYY (e.g. 2024/2025)")
    .max(9, "Format Tahun Akademik harus YYYY/YYYY (e.g. 2024/2025)")
    .refine((val) => /^\d{4}\/\d{4}$/.test(val), {
      message: "Format Tahun Akademik harus YYYY/YYYY (e.g. 2024/2025)",
    }),
});

export const CreateSemesterSchema = z.object({
  academicYearId: z.string().uuid("Tahun akademik tidak valid"),
  name: z.string().min(3, "Nama semester minimal 3 karakter (e.g., Ganjil, Genap)"),
});

export type CreateAcademicYearInput = z.infer<typeof CreateAcademicYearSchema>;
export type CreateSemesterInput = z.infer<typeof CreateSemesterSchema>;
