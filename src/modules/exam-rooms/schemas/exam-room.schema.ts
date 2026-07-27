import { z } from "zod";

export const CreateExamRoomSchema = z.object({
  name: z
    .string()
    .min(1, "Nama ruang ujian minimal 1 karakter")
    .max(50, "Nama ruang ujian maksimal 50 karakter")
    .transform((val) => val.trim()),
  capacity: z
    .preprocess((val) => {
      if (val === "" || val === undefined || val === null) return null;
      const parsed = parseInt(String(val), 10);
      return isNaN(parsed) ? null : parsed;
    }, z.number().int().positive("Kapasitas harus positif").nullable())
    .optional(),
  description: z
    .string()
    .max(255, "Deskripsi maksimal 255 karakter")
    .nullable()
    .optional()
    .transform((val) => val?.trim() || null),
});

export const UpdateExamRoomSchema = CreateExamRoomSchema;

export type CreateExamRoomInput = z.infer<typeof CreateExamRoomSchema>;
export type UpdateExamRoomInput = z.infer<typeof UpdateExamRoomSchema>;
