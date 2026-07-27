import { PeriodRepository } from "../repositories/period.repository";
import { PeriodSchema, PeriodInput } from "../schemas/period.schema";

export class CreatePeriodUseCase {
  constructor(private repo = new PeriodRepository()) {}

  async execute(input: PeriodInput) {
    const result = PeriodSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { periodNumber, startTime, endTime, isBreak, scheduleSetId } = result.data;

    // Check if periodNumber already exists under the same scheduleSetId (only if it is a JP, i.e. not break)
    if (periodNumber !== null && periodNumber !== undefined) {
      const periods = await this.repo.findAll(scheduleSetId);
      const existing = periods.find((p) => p.periodNumber === periodNumber);
      if (existing) {
        throw new Error(`Jam Pelajaran (JP) ${periodNumber} sudah terdaftar pada set jadwal ini.`);
      }
    }

    return this.repo.create({ periodNumber, startTime, endTime, isBreak, scheduleSetId });
  }
}
