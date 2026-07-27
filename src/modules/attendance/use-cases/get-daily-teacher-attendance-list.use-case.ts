import { DailyTeacherAttendanceRepository } from "../repositories/daily-teacher-attendance.repository";
import { GenerateDailyAssignmentsUseCase } from "@/src/modules/schedules/use-cases/generate-daily-assignments.use-case";

export class GetDailyTeacherAttendanceListUseCase {
  constructor(
    private dailyAttendanceRepo = new DailyTeacherAttendanceRepository(),
    private generateUseCase = new GenerateDailyAssignmentsUseCase()
  ) {}

  async execute(dateString?: string) {
    const date = dateString ? new Date(dateString) : new Date();

    // Auto-generate daily assignments on-demand
    try {
      await this.generateUseCase.execute(date);
    } catch (e) {
      console.error("Auto-generator failed in GetDailyTeacherAttendanceList:", e);
    }

    return this.dailyAttendanceRepo.findAllForDate(date);
  }
}
