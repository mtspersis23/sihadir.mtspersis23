import { z } from "zod";

export const UpdateSettingsSchema = z.object({
  schoolName: z
    .string()
    .min(3, "Nama sekolah/madrasah minimal 3 karakter")
    .max(100, "Nama sekolah/madrasah maksimal 100 karakter"),
  principalName: z
    .string()
    .max(100, "Nama kepala madrasah maksimal 100 karakter")
    .optional()
    .nullable(),
  address: z
    .string()
    .max(200, "Alamat maksimal 200 karakter")
    .optional()
    .nullable(),
  latitude: z
    .preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().nullable()
    )
    .optional()
    .nullable(),
  longitude: z
    .preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().nullable()
    )
    .optional()
    .nullable(),
  gpsRadius: z
    .preprocess(
      (val) => (val === "" || val === undefined || val === null ? 50 : Number(val)),
      z.number().int().min(10, "Radius minimal 10 meter").max(1000, "Radius maksimal 1000 meter")
    ),
});

export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;
