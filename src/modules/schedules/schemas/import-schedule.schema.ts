import { z } from "zod";

export const ImportScheduleRowSchema = z.object({
  hari: z
    .string()
    .min(1, "Hari tidak boleh kosong")
    .transform((val) => val.toUpperCase().trim()),
  jamKe: z.preprocess(
    (val) => (val !== undefined && val !== null ? String(val).trim() : ""),
    z
      .string()
      .min(1, "Jam Ke tidak boleh kosong")
      .refine(
        (val) => /^\d+$/.test(val) || /^\d+-\d+$/.test(val),
        "Jam Ke harus berupa angka (contoh: 7) atau rentang (contoh: 7-8)"
      )
      .transform((val) => {
        if (/^\d+-\d+$/.test(val)) {
          const [start, end] = val.split("-").map(Number);
          return { start, end };
        }
        const num = Number(val);
        return { start: num, end: num };
      })
  ),
  kodeMapel: z
    .string()
    .min(1, "Kode Mapel tidak boleh kosong")
    .transform((val) => val.trim().toUpperCase()),
  kodeGuru: z
    .string()
    .min(1, "Kode Guru tidak boleh kosong")
    .transform((val) => val.trim().toUpperCase()),
});

export type ImportScheduleRowInput = z.input<typeof ImportScheduleRowSchema>;
export type ImportScheduleRowParsed = z.infer<typeof ImportScheduleRowSchema>;
