import { AttendanceRepository } from "../repositories/attendance.repository";
import { prisma } from "@/src/common/lib/prisma";

export class GetAssignmentDetailsUseCase {
  constructor(private attendanceRepo = new AttendanceRepository()) {}

  async execute(id: string) {
    const details = await this.attendanceRepo.findAssignmentDetails(id);
    if (!details) {
      throw new Error("Sesi penugasan harian tidak ditemukan.");
    }

    const startOfDay = new Date(details.date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(details.date);
    endOfDay.setHours(23, 59, 59, 999);

    const dailyAttendance = await prisma.dailyTeacherAttendance.findFirst({
      where: {
        teacherId: details.assignedTeacherId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    return {
      ...details,
      dailyTeacherAttendance: dailyAttendance,
    };
  }
}
