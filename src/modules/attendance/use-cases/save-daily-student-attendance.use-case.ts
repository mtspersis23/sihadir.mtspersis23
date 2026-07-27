import { StudentAttendanceStatus } from "@prisma/client";
import { DailyStudentAttendanceRepository } from "../repositories/daily-student-attendance.repository";

export interface SaveDailyStudentAttendanceRecordInput {
  studentId: string;
  status: StudentAttendanceStatus;
  notes?: string | null;
}

export class SaveDailyStudentAttendanceUseCase {
  constructor(private dailyStudentAttendanceRepo = new DailyStudentAttendanceRepository()) {}

  async execute(params: {
    classId: string;
    date: string;
    recordedById: string | null;
    records: SaveDailyStudentAttendanceRecordInput[];
  }) {
    if (!params.classId) {
      throw new Error("ID kelas harus diisi.");
    }

    if (!params.date) {
      throw new Error("Tanggal harus diisi.");
    }

    if (!params.records || params.records.length === 0) {
      throw new Error("Data absensi tidak boleh kosong.");
    }

    const targetDate = new Date(params.date);
    if (isNaN(targetDate.getTime())) {
      throw new Error("Format tanggal tidak valid.");
    }

    // 1. Bulk upsert daily student attendance (Induk)
    await this.dailyStudentAttendanceRepo.saveClassDailyAttendances({
      classId: params.classId,
      date: targetDate,
      recordedById: params.recordedById,
      records: params.records,
    });

    // 2. Propagate to Child Attendances (Anak / JP KBM)
    // Note: This updates all teaching class periods (JP) of the day for the class to match the parent attendance.
    await this.dailyStudentAttendanceRepo.propagateToChildAttendances({
      classId: params.classId,
      date: targetDate,
      records: params.records,
    });

    return { success: true };
  }
}
