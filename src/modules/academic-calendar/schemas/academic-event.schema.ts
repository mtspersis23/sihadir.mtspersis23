import { z } from "zod";

export const CreateAcademicEventSchema = z
  .object({
    title: z.string().min(3, "Judul minimal 3 karakter").max(100, "Judul maksimal 100 karakter"),
    description: z.string().max(500, "Deskripsi maksimal 500 karakter").optional(),
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "Tanggal mulai tidak valid",
    }),
    endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "Tanggal selesai tidak valid",
    }),
    eventType: z.enum(["HOLIDAY", "NON_KBM", "EXAM", "OTHER"], {
      message: "Jenis agenda tidak valid",
    }),
    isKbmActive: z.boolean(),
    targetGrade: z
      .preprocess(
        (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
        z.number().int().min(7).max(9).nullable()
      )
      .optional()
      .nullable(),
  })
  .refine(
    (data) => new Date(data.endDate) >= new Date(data.startDate),
    {
      message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
      path: ["endDate"],
    }
  );

export const UpdateAcademicEventSchema = CreateAcademicEventSchema;

export type CreateAcademicEventInput = z.infer<typeof CreateAcademicEventSchema>;
export type UpdateAcademicEventInput = z.infer<typeof UpdateAcademicEventSchema>;
