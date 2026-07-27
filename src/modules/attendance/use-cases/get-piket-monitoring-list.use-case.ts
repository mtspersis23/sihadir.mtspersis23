import { PiketRepository } from "../repositories/piket.repository";
import { GenerateDailyAssignmentsUseCase } from "@/src/modules/schedules/use-cases/generate-daily-assignments.use-case";

export class GetPiketMonitoringListUseCase {
  constructor(
    private piketRepo = new PiketRepository(),
    private generateUseCase = new GenerateDailyAssignmentsUseCase()
  ) {}

  async execute(date?: Date) {
    const targetDate = date || new Date();

    // Auto-generate daily assignments on-demand
    try {
      await this.generateUseCase.execute(targetDate);
    } catch (e) {
      console.error("Auto-generator failed in Piket:", e);
    }

    const allAssignments = await this.piketRepo.findDailyAssignmentsForDate(targetDate);

    const now = new Date();
    const needingPiket = [];

    for (const session of allAssignments) {
      // 1. Check if teacher reported absence (status ABSENT or EXCUSED)
      const isTeacherAbsent =
        session.teacherAttendance &&
        (session.teacherAttendance.status === "ABSENT" ||
          session.teacherAttendance.status === "EXCUSED");

      // 2. Check if period started 15 minutes ago and teacher has not checked in
      const [startHours, startMinutes] = session.period.startTime.split(":").map(Number);
      const targetStart = new Date(session.date);
      targetStart.setHours(startHours, startMinutes, 0, 0);

      // Check if current date matches the session date to apply the real-time overdue check
      const isToday = now.toDateString() === targetStart.toDateString();
      const isOverdue =
        isToday &&
        !session.teacherAttendance &&
        now.getTime() > targetStart.getTime() + 15 * 60 * 1000;

      // Note: For testing or looking back at previous days, any session on a past date without teacher check-in
      // is also considered overdue/absent.
      const isPastDate = now.getTime() > targetStart.getTime() + 24 * 60 * 60 * 1000;
      const isPastOverdue = !isToday && isPastDate && !session.teacherAttendance;

      if (isTeacherAbsent || isOverdue || isPastOverdue) {
        needingPiket.push({
          ...session,
          reasonNeeded: isTeacherAbsent
            ? `Guru mengajukan izin: ${session.teacherAttendance?.reason || "Tanpa alasan"}`
            : isPastOverdue
            ? "Kelas selesai tanpa check-in guru pengampu"
            : "Guru belum check-in setelah 15 menit JP dimulai",
          statusType: isTeacherAbsent ? "ABSENT_EXCUSED" : "OVERDUE",
        });
      }
    }

    return {
      needingPiket,
      allAssignments,
    };
  }
}
