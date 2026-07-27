import { prisma } from "@/src/common/lib/prisma";
import { ScheduleSetType } from "@prisma/client";

export interface CreateScheduleSetData {
  name: string;
  type: ScheduleSetType;
  isActive?: boolean;
  semesterId: string;
}

export class ScheduleSetRepository {
  async findAll(semesterId: string) {
    return prisma.scheduleSet.findMany({
      where: { semesterId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.scheduleSet.findUnique({
      where: { id },
      include: {
        semester: true,
      },
    });
  }

  async findActive(semesterId: string) {
    return prisma.scheduleSet.findFirst({
      where: { semesterId, isActive: true },
    });
  }

  async create(data: CreateScheduleSetData) {
    return prisma.scheduleSet.create({
      data,
    });
  }

  async update(id: string, data: Partial<CreateScheduleSetData>) {
    return prisma.scheduleSet.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.scheduleSet.delete({
      where: { id },
    });
  }

  async deactivateAllInSemester(semesterId: string) {
    return prisma.scheduleSet.updateMany({
      where: { semesterId },
      data: { isActive: false },
    });
  }

  async setActive(id: string, semesterId: string) {
    return prisma.$transaction([
      prisma.scheduleSet.updateMany({
        where: { semesterId },
        data: { isActive: false },
      }),
      prisma.scheduleSet.update({
        where: { id },
        data: { isActive: true },
      }),
    ]);
  }
}
