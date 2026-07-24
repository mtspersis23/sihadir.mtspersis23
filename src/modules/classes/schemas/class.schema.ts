import { z } from "zod";

export const CreateClassSchema = z.object({
  name: z.string().min(3, "Nama kelas minimal 3 karakter (contoh: VII-A)"),
  grade: z.coerce.number().int().min(7).max(12),
  homeroomTeacherId: z.string().nullable().optional().or(z.literal("")),
});

export const UpdateClassSchema = CreateClassSchema.extend({
  id: z.string(),
});

export type CreateClassInput = z.infer<typeof CreateClassSchema>;
export type UpdateClassInput = z.infer<typeof UpdateClassSchema>;
