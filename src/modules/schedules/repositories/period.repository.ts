import { prisma } from "@/src/common/lib/prisma";

export class PeriodRepository {
  async findAll(scheduleSetId?: string) {
    if (!scheduleSetId) return [];
    return prisma.period.findMany({
      where: { scheduleSetId },
      orderBy: {
        startTime: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.period.findUnique({
      where: { id },
    });
  }

  async create(data: { periodNumber?: number | null; startTime: string; endTime: string; isBreak?: boolean; scheduleSetId: string }) {
    return prisma.period.create({
      data,
    });
  }

  async update(id: string, data: { periodNumber?: number | null; startTime: string; endTime: string; isBreak?: boolean }) {
    return prisma.period.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.period.delete({
      where: { id },
    });
  }

  async findByNumber(periodNumber: number, scheduleSetId: string) {
    return prisma.period.findFirst({
      where: {
        periodNumber,
        scheduleSetId,
      },
    });
  }
}
