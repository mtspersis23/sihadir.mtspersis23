import { prisma } from "@/src/common/lib/prisma";

export class ClassRepository {
  async findAll(academicYearId?: string) {
    return prisma.class.findMany({
      where: academicYearId ? { academicYearId } : undefined,
      include: {
        homeroomTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      orderBy: [
        { grade: "asc" },
        { name: "asc" },
      ],
    });
  }

  async findById(id: string) {
    return prisma.class.findUnique({
      where: { id },
      include: {
        homeroomTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findByNameAndYear(name: string, academicYearId: string) {
    return prisma.class.findFirst({
      where: {
        name,
        academicYearId,
      },
    });
  }

  async findByHomeroomTeacher(teacherId: string, academicYearId: string) {
    return prisma.class.findFirst({
      where: {
        homeroomTeacherId: teacherId,
        academicYearId,
      },
    });
  }

  async create(data: {
    name: string;
    grade: number;
    homeroomTeacherId?: string | null;
    academicYearId: string;
  }) {
    return prisma.class.create({
      data: {
        name: data.name,
        grade: data.grade,
        homeroomTeacherId: data.homeroomTeacherId || null,
        academicYearId: data.academicYearId,
      },
      include: {
        homeroomTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: {
      name: string;
      grade: number;
      homeroomTeacherId?: string | null;
    }
  ) {
    return prisma.class.update({
      where: { id },
      data: {
        name: data.name,
        grade: data.grade,
        homeroomTeacherId: data.homeroomTeacherId || null,
      },
      include: {
        homeroomTeacher: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Delete student enrollments in this class
      await tx.classEnrollment.deleteMany({
        where: { classId: id },
      });

      // 2. Delete Class
      await tx.class.delete({
        where: { id },
      });

      return { success: true };
    });
  }
}
