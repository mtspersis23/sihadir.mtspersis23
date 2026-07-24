import { AttendanceRepository } from "../repositories/attendance.repository";

export class GetTodayAssignmentsUseCase {
  constructor(private attendanceRepo = new AttendanceRepository()) {}

  async execute(params: { teacherId?: string; role: string; date?: Date }) {
    const targetDate = params.date || new Date();

    if (params.role === "TEACHER") {
      if (!params.teacherId) {
        throw new Error("ID Guru diperlukan untuk guru.");
      }
      return this.attendanceRepo.findTodayAssignmentsForTeacher(params.teacherId, targetDate);
    }

    // Admin & Curriculum can see all schedules
    return this.attendanceRepo.findTodayAssignmentsForAll(targetDate);
  }
}
