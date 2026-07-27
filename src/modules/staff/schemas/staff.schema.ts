import { z } from "zod";

export const CreateStaffSchema = z.object({
  name: z
    .string()
    .min(3, "Nama staff minimal 3 karakter")
    .max(100, "Nama staff maksimal 100 karakter"),
  gender: z.enum(["MALE", "FEMALE"], {
    message: "Jenis kelamin harus Laki-laki atau Perempuan",
  }),
  phone: z
    .string()
    .min(5, "Nomor telepon minimal 5 digit")
    .max(20, "Nomor telepon maksimal 20 digit"),
  roleName: z
    .string()
    .min(2, "Jabatan/Peran minimal 2 karakter (e.g. Keuangan, Tata Usaha)")
    .max(50, "Jabatan/Peran maksimal 50 karakter"),
  nip: z
    .string()
    .max(30, "NIP maksimal 30 karakter")
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
  teacherId: z
    .string()
    .uuid("Guru pengampu tidak valid")
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
  email: z.string().email("Format email tidak valid").nullable().optional().or(z.literal("")),
  password: z.string().min(6, "Password minimal 6 karakter").nullable().optional().or(z.literal("")),
  role: z.enum(["ADMIN", "CURRICULUM", "TEACHER", "STAFF"]).optional().default("STAFF"),
});

export const UpdateStaffSchema = CreateStaffSchema;

export type CreateStaffInput = z.infer<typeof CreateStaffSchema>;
export type UpdateStaffInput = z.infer<typeof UpdateStaffSchema>;
