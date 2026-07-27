import { prisma } from "@/src/common/lib/prisma";

export class SubjectRepository {
  async findAll() {
    return prisma.subject.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.subject.findUnique({
      where: { id },
    });
  }

  async findByCode(code: string) {
    return prisma.subject.findUnique({
      where: { code },
    });
  }

  async findByCodes(codes: string[]) {
    if (codes.length === 0) return [];
    return prisma.subject.findMany({
      where: {
        code: {
          in: codes,
        },
      },
    });
  }
}
