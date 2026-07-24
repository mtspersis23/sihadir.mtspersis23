import { prisma } from "@/src/common/lib/prisma";

export class AcademicCycleRepository {
  async getActiveAcademicYear() {
    return prisma.academicYear.findFirst({
      where: {
        isActive: true,
      },
    });
  }

  async getActiveSemester() {
    return prisma.semester.findFirst({
      where: {
        isActive: true,
      },
      include: {
        academicYear: true,
      },
    });
  }
}
