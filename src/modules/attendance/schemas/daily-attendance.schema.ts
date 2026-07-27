import { z } from "zod";
import { AttendanceStatus } from "@prisma/client";

export const RecordDailyAttendanceSchema = z.object({
  teacherId: z.string().uuid({ message: "ID Guru tidak valid" }),
  status: z.nativeEnum(AttendanceStatus),
  notes: z.string().optional().nullable(),
  dateString: z.string().optional(), // optional date string override for test/backdate
});

export type RecordDailyAttendanceInput = z.infer<typeof RecordDailyAttendanceSchema>;
