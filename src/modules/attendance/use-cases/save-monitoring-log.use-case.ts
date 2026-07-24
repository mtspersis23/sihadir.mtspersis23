import { PiketRepository } from "../repositories/piket.repository";
import { MonitoringLogInput, MonitoringLogSchema } from "../schemas/piket.schema";

export class SaveMonitoringLogUseCase {
  constructor(private piketRepo = new PiketRepository()) {}

  async execute(params: {
    dailyAssignmentId: string;
    piketTeacherId: string;
    notes: string;
    isCompleted: boolean;
  }) {
    const validated = MonitoringLogSchema.parse({
      dailyAssignmentId: params.dailyAssignmentId,
      notes: params.notes,
      isCompleted: params.isCompleted,
    });

    if (!params.piketTeacherId) {
      throw new Error("ID Guru Piket diperlukan.");
    }

    return this.piketRepo.saveMonitoringLog({
      dailyAssignmentId: validated.dailyAssignmentId,
      piketTeacherId: params.piketTeacherId,
      notes: validated.notes,
      isCompleted: validated.isCompleted,
    });
  }
}
