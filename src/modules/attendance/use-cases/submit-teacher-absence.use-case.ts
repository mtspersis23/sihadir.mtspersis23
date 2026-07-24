import { PiketRepository } from "../repositories/piket.repository";
import { TeacherAbsenceInput, TeacherAbsenceSchema } from "../schemas/piket.schema";
import { AttendanceStatus } from "@prisma/client";

export class SubmitTeacherAbsenceUseCase {
  constructor(private piketRepo = new PiketRepository()) {}

  async execute(input: TeacherAbsenceInput) {
    const validated = TeacherAbsenceSchema.parse(input);

    // 1. Save or update teacher attendance status to EXCUSED
    await this.piketRepo.updateAssignmentTeacherStatus(
      validated.dailyAssignmentId,
      AttendanceStatus.EXCUSED,
      validated.reason
    );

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
