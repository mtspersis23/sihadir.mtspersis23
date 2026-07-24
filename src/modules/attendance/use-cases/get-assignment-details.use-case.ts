import { AttendanceRepository } from "../repositories/attendance.repository";

export class GetAssignmentDetailsUseCase {
  constructor(private attendanceRepo = new AttendanceRepository()) {}

  async execute(id: string) {
    const details = await this.attendanceRepo.findAssignmentDetails(id);
    if (!details) {
      throw new Error("Sesi penugasan harian tidak ditemukan.");
    }
    return details;
  }
}
