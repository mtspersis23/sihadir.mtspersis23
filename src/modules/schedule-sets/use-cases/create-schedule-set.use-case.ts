import { ScheduleSetRepository } from "../repositories/schedule-set.repository";
import { CreateScheduleSetSchema, CreateScheduleSetInput } from "../schemas/schedule-set.schema";
import { prisma } from "@/src/common/lib/prisma";

export class CreateScheduleSetUseCase {
  constructor(private repo = new ScheduleSetRepository()) {}

  async execute(input: CreateScheduleSetInput) {
    const result = CreateScheduleSetSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { name, type, isActive, semesterId } = result.data;

    // If isActive is true, we deactivate other sets in this semester first
    if (isActive) {
      await this.repo.deactivateAllInSemester(semesterId);
    }

    const newSet = await this.repo.create({
      name,
      type,
      isActive,
      semesterId,
    });

    // Automatically seed JPs for this new set (either copy from currently active set or use defaults)
    const activeSet = await prisma.scheduleSet.findFirst({
      where: { semesterId, isActive: true },
      include: { periods: true },
    });

    const periodsToCopy = activeSet && activeSet.periods.length > 0
      ? activeSet.periods
      : [
          { periodNumber: 1, startTime: "07:00", endTime: "07:45" },
          { periodNumber: 2, startTime: "07:45", endTime: "08:30" },
          { periodNumber: 3, startTime: "08:30", endTime: "09:15" },
          { periodNumber: 4, startTime: "09:30", endTime: "10:15" },
          { periodNumber: 5, startTime: "10:15", endTime: "11:00" },
          { periodNumber: 6, startTime: "11:00", endTime: "11:45" },
          { periodNumber: 7, startTime: "12:30", endTime: "13:15" },
          { periodNumber: 8, startTime: "13:15", endTime: "14:00" },
        ];

    for (const p of periodsToCopy) {
      await prisma.period.create({
        data: {
          periodNumber: p.periodNumber,
          startTime: p.startTime,
          endTime: p.endTime,
          scheduleSetId: newSet.id,
        },
      });
    }

    return newSet;
  }
}
