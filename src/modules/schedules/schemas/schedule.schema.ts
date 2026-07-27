import { z } from "zod";
import { DayOfWeek } from "@prisma/client";

export const CreateScheduleSchema = z.object({
  dayOfWeek: z.nativeEnum(DayOfWeek, {
    message: "Hari tidak valid",
  }),
  periodId: z.string().uuid({ message: "Jam Pelajaran (JP) tidak valid" }),
  classId: z.string().uuid({ message: "Kelas tidak valid" }),
  subjectId: z.string().uuid({ message: "Mata Pelajaran tidak valid" }),
  teacherId: z.string().uuid({ message: "Guru Pengampu tidak valid" }),
  scheduleSetId: z.string().uuid({ message: "Set Jadwal wajib dipilih" }),
  examRoomId: z.string().uuid({ message: "Ruang Ujian tidak valid" }).nullable().optional(),
  linkedScheduleId: z.string().uuid({ message: "Jadwal Terhubung tidak valid" }).nullable().optional(),
});

export const UpdateScheduleSchema = CreateScheduleSchema;

export type CreateScheduleInput = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof UpdateScheduleSchema>;
