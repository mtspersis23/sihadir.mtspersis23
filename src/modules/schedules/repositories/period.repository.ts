import { prisma } from "@/src/common/lib/prisma";

export class PeriodRepository {
  async findAll() {
    return prisma.period.findMany({
      orderBy: {
        periodNumber: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.period.findUnique({
      where: { id },
    });
  }
}
