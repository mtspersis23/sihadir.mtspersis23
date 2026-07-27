import { PeriodRepository } from "../repositories/period.repository";
import { PeriodSchema, PeriodInput } from "../schemas/period.schema";

export class UpdatePeriodUseCase {
  constructor(private repo = new PeriodRepository()) {}

  async execute(id: string, input: PeriodInput) {
    const existingPeriod = await this.repo.findById(id);
    if (!existingPeriod) {
      throw new Error("Jam Pelajaran (JP) tidak ditemukan.");
    }

    const result = PeriodSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { periodNumber, startTime, endTime, isBreak, scheduleSetId } = result.data;

    // Check uniqueness of periodNumber if changed under the same scheduleSetId (only if it is a JP, i.e. not break)
    if (periodNumber !== null && periodNumber !== undefined && periodNumber !== existingPeriod.periodNumber) {
      const periods = await this.repo.findAll(scheduleSetId);
      const duplicate = periods.find((p) => p.periodNumber === periodNumber && p.id !== id);
      if (duplicate) {
        throw new Error(`Jam Pelajaran (JP) ${periodNumber} sudah terdaftar pada set jadwal ini.`);
      }
    }

    return this.repo.update(id, { periodNumber, startTime, endTime, isBreak });
  }
}
