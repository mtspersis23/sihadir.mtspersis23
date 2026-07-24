import { z } from "zod";

export const TeacherAbsenceSchema = z.object({
  dailyAssignmentId: z.string().uuid({ message: "ID Sesi penugasan tidak valid" }),
  reason: z.string().min(3, { message: "Alasan izin minimal harus 3 karakter" }),
  title: z.string().min(3, { message: "Judul tugas minimal harus 3 karakter" }),
  description: z.string().min(5, { message: "Deskripsi tugas minimal harus 5 karakter" }),
  attachmentUrl: z.string().url({ message: "Format URL lampiran tidak valid" }).or(z.literal("")).optional(),
  notesForPiket: z.string().optional(),
});

export const MonitoringLogSchema = z.object({
  dailyAssignmentId: z.string().uuid({ message: "ID Sesi penugasan tidak valid" }),
  notes: z.string().min(3, { message: "Catatan pemantauan minimal harus 3 karakter" }),
  isCompleted: z.boolean(),
});

export type TeacherAbsenceInput = z.infer<typeof TeacherAbsenceSchema>;
export type MonitoringLogInput = z.infer<typeof MonitoringLogSchema>;
