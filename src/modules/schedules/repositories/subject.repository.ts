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
}
