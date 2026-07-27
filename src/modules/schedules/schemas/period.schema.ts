import { z } from "zod";

export const PeriodSchema = z.object({
  periodNumber: z.preprocess((val) => {
    if (val === "" || val === null || val === undefined) return null;
    return parseInt(String(val), 10);
  }, z.number().int().positive("JP harus berupa angka positif").nullable().optional()),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format jam mulai tidak valid (HH:MM)"),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format jam selesai tidak valid (HH:MM)"),
  isBreak: z.boolean().optional().default(false),
  scheduleSetId: z.string().uuid("Set Jadwal tidak valid"),
}).refine((data) => {
  if (!data.isBreak && (data.periodNumber === null || data.periodNumber === undefined)) {
    return false;
  }
  return true;
}, {
  message: "Nomor JP wajib diisi untuk Jam Pelajaran non-istirahat",
  path: ["periodNumber"],
});
 
export type PeriodInput = z.infer<typeof PeriodSchema>;
