import { prisma } from "@/src/common/lib/prisma";

export class AcademicYearRepository {
  async findAll() {
    return prisma.academicYear.findMany({
      orderBy: { name: "desc" },
      include: {
        semesters: {
          orderBy: { name: "asc" },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.academicYear.findUnique({
      where: { id },
      include: { semesters: true },
    });
  }

  async findByName(name: string) {
    return prisma.academicYear.findUnique({
      where: { name },
    });
  }

  async createYear(name: string) {
    // Determine if this is the first year to make it active automatically
    const count = await prisma.academicYear.count();
    return prisma.academicYear.create({
      data: {
        name,
        isActive: count === 0,
      },
    });
  }

  async createSemester(academicYearId: string, name: string) {
    const count = await prisma.semester.count({
      where: { academicYearId },
    });
    return prisma.semester.create({
      data: {
        academicYearId,
        name,
        isActive: count === 0,
      },
    });
  }

  async setActiveYear(id: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Deactivate all years
      await tx.academicYear.updateMany({
        data: { isActive: false },
      });
      // 2. Set targeted year active
      const activeYear = await tx.academicYear.update({
        where: { id },
        data: { isActive: true },
      });
      // 3. Make sure at least one semester in this year is active
      const semesters = await tx.semester.findMany({
        where: { academicYearId: id },
      });
      if (semesters.length > 0 && !semesters.some((s) => s.isActive)) {
        await tx.semester.update({
          where: { id: semesters[0].id },
          data: { isActive: true },
        });
      }
      return activeYear;
    });
  }

  async setActiveSemester(id: string) {
    const semester = await prisma.semester.findUnique({ where: { id } });
    if (!semester) throw new Error("Semester tidak ditemukan");

    return prisma.$transaction(async (tx) => {
      // 1. Deactivate all semesters under this year
      await tx.semester.updateMany({
        where: { academicYearId: semester.academicYearId },
        data: { isActive: false },
      });
      // 2. Set targeted semester active
      return tx.semester.update({
        where: { id },
        data: { isActive: true },
      });
    });
  }
}
