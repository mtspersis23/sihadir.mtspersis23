import { DailyStudentAttendanceRepository } from "../repositories/daily-student-attendance.repository";

export class GetDailyStudentAttendanceUseCase {
  constructor(private dailyStudentAttendanceRepo = new DailyStudentAttendanceRepository()) {}

  async execute(params: { classId: string; date: string }) {
    if (!params.classId) {
      throw new Error("ID kelas harus diisi.");
    }

    if (!params.date) {
      throw new Error("Tanggal harus diisi.");
    }

    const targetDate = new Date(params.date);
    if (isNaN(targetDate.getTime())) {
      throw new Error("Format tanggal tidak valid.");
    }

    return this.dailyStudentAttendanceRepo.findByClassAndDate(params.classId, targetDate);
  }
}
