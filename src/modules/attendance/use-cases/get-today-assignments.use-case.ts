import { AttendanceRepository } from "../repositories/attendance.repository";
import { GenerateDailyAssignmentsUseCase } from "@/src/modules/schedules/use-cases/generate-daily-assignments.use-case";

export class GetTodayAssignmentsUseCase {
  constructor(
    private attendanceRepo = new AttendanceRepository(),
    private generateUseCase = new GenerateDailyAssignmentsUseCase()
  ) {}

  async execute(params: { teacherId?: string; role: string; date?: Date }) {
    const targetDate = params.date || new Date();

    // Auto-generate daily assignments on-demand
    try {
      await this.generateUseCase.execute(targetDate);
    } catch (e) {
      console.error("Auto-generator failed in GetTodayAssignments:", e);
    }

    if (params.role === "TEACHER" || params.role === "CURRICULUM") {
      if (!params.teacherId) {
        return [];
      }
      return this.attendanceRepo.findTodayAssignmentsForTeacher(params.teacherId, targetDate);
    }

    // Admin & Staff (Guru Piket) can see all schedules
    return this.attendanceRepo.findTodayAssignmentsForAll(targetDate);
  }
}
