import { z } from "zod";
import { DayOfWeek } from "@prisma/client";

export const CreateScheduleSchema = z.object({
  dayOfWeek: z.nativeEnum(DayOfWeek, {
    errorMap: () => ({ message: "Hari tidak valid" }),
  }),
  periodId: z.string().uuid({ message: "Jam Pelajaran (JP) tidak valid" }),
  classId: z.string().uuid({ message: "Kelas tidak valid" }),
  subjectId: z.string().uuid({ message: "Mata Pelajaran tidak valid" }),
  teacherId: z.string().uuid({ message: "Guru Pengampu tidak valid" }),
});

export const UpdateScheduleSchema = CreateScheduleSchema;

export type CreateScheduleInput = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof UpdateScheduleSchema>;
