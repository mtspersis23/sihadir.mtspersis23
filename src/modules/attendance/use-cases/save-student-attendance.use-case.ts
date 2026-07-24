import { AttendanceRepository } from "../repositories/attendance.repository";
import { StudentAttendanceStatus } from "@prisma/client";

export interface StudentAttendanceInput {
  studentId: string;
  status: StudentAttendanceStatus;
  notes?: string | null;
}

export class SaveStudentAttendanceUseCase {
  constructor(private attendanceRepo = new AttendanceRepository()) {}

  async execute(params: {
    dailyAssignmentId: string;
    attendances: StudentAttendanceInput[];
  }) {
    if (!params.dailyAssignmentId) {
      throw new Error("ID Sesi penugasan harian diperlukan.");
    }

    if (!params.attendances || params.attendances.length === 0) {
      throw new Error("Data absensi siswa tidak boleh kosong.");
    }

    // Verify session exists
    const session = await this.attendanceRepo.findAssignmentDetails(params.dailyAssignmentId);
    if (!session) {
      throw new Error("Sesi penugasan harian tidak ditemukan.");
    }

    // Save attendances in repository
    return this.attendanceRepo.saveStudentAttendances(
      params.dailyAssignmentId,
      params.attendances
    );
  }
}
