import { PiketRepository } from "../repositories/piket.repository";
import { AttendanceRepository } from "../repositories/attendance.repository";
import { TeacherAbsenceInput, TeacherAbsenceSchema } from "../schemas/piket.schema";
import { AttendanceStatus } from "@prisma/client";

export class SubmitTeacherAbsenceUseCase {
  constructor(
    private piketRepo = new PiketRepository(),
    private attendanceRepo = new AttendanceRepository()
  ) {}

  async execute(input: TeacherAbsenceInput) {
    const validated = TeacherAbsenceSchema.parse(input);

    // 1. Save or update teacher attendance status to EXCUSED
    await this.piketRepo.updateAssignmentTeacherStatus(
      validated.dailyAssignmentId,
      AttendanceStatus.EXCUSED,
      validated.reason
    );

    // 1.5 Propagate absence to linked daily assignments (kelas gabung)
    const linkedAssignments = await this.attendanceRepo.findLinkedDailyAssignments(
      validated.dailyAssignmentId
    );
    for (const linkedAssignment of linkedAssignments) {
      await this.piketRepo.updateAssignmentTeacherStatus(
        linkedAssignment.id,
        AttendanceStatus.EXCUSED,
        validated.reason
      );
    }

    // 2. Create the TeacherTask record
    return this.piketRepo.createTeacherTask({
      dailyAssignmentId: validated.dailyAssignmentId,
      title: validated.title,
      description: validated.description,
      attachmentUrl: validated.attachmentUrl,
      notesForPiket: validated.notesForPiket,
    });
  }
}
