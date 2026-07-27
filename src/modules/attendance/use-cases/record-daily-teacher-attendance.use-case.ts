import { DailyTeacherAttendanceRepository } from "../repositories/daily-teacher-attendance.repository";
import { RecordDailyAttendanceInput, RecordDailyAttendanceSchema } from "../schemas/daily-attendance.schema";
import { AttendanceStatus } from "@prisma/client";

export class RecordDailyTeacherAttendanceUseCase {
  constructor(private dailyAttendanceRepo = new DailyTeacherAttendanceRepository()) {}

  async execute(input: RecordDailyAttendanceInput, piketTeacherId: string | null) {
    const validated = RecordDailyAttendanceSchema.parse(input);

    const date = validated.dateString ? new Date(validated.dateString) : new Date();

    // 1. Upsert daily teacher attendance (Induk)
    const attendance = await this.dailyAttendanceRepo.upsert({
      teacherId: validated.teacherId,
      date,
      status: validated.status,
      piketTeacherId,
      notes: validated.notes,
      checkInTime: validated.status === AttendanceStatus.PRESENT || validated.status === AttendanceStatus.LATE ? new Date() : null,
    });

    // 2. If status is EXCUSED, SICK, or ABSENT, automatically sync and mark all daily assignments for today (Anak)
    if (
      validated.status === AttendanceStatus.EXCUSED ||
      validated.status === AttendanceStatus.SICK ||
      validated.status === AttendanceStatus.ABSENT
    ) {
      await this.dailyAttendanceRepo.updateAllAssignmentsByStatus(
        validated.teacherId,
        date,
        validated.status
      );
    }

    return attendance;
  }
}
