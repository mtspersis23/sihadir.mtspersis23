import { prisma } from "@/src/common/lib/prisma";

export class TeacherRepository {
  async findByCode(code: string) {
    return prisma.teacher.findFirst({
      where: {
        code: {
          equals: code,
          mode: "insensitive",
        },
        deletedAt: null,
      },
    });
  }

  async findByCodes(codes: string[]) {
    if (codes.length === 0) return [];
    return prisma.teacher.findMany({
      where: {
        OR: codes.map((code) => ({
          code: {
            equals: code,
            mode: "insensitive",
          },
        })),
        deletedAt: null,
      },
    });
  }
}
