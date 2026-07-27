import { z } from "zod";
import { ScheduleSetType } from "@prisma/client";

export const CreateScheduleSetSchema = z.object({
  name: z
    .string()
    .min(3, "Nama set jadwal minimal 3 karakter")
    .max(100, "Nama set jadwal maksimal 100 karakter")
    .transform((val) => val.trim()),
  type: z.nativeEnum(ScheduleSetType),
  isActive: z.boolean().default(false),
  semesterId: z.string().uuid("Semester ID tidak valid"),
});

export const UpdateScheduleSetSchema = CreateScheduleSetSchema.partial().omit({
  semesterId: true,
});

export type CreateScheduleSetInput = z.infer<typeof CreateScheduleSetSchema>;
export type UpdateScheduleSetInput = z.infer<typeof UpdateScheduleSetSchema>;
