import { ScheduleSetRepository } from "../repositories/schedule-set.repository";
import { UpdateScheduleSetSchema, UpdateScheduleSetInput } from "../schemas/schedule-set.schema";

export class UpdateScheduleSetUseCase {
  constructor(private repo = new ScheduleSetRepository()) {}

  async execute(id: string, input: UpdateScheduleSetInput) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error("Set jadwal tidak ditemukan");
    }

    const result = UpdateScheduleSetSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, type, isActive } = result.data;

    // If isActive is toggled to true, we deactivate others in the semester
    if (isActive && !existing.isActive) {
      await this.repo.deactivateAllInSemester(existing.semesterId);
    }

    return this.repo.update(id, { name, type, isActive });
  }
}
