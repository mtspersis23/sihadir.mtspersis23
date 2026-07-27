import { prisma } from "@/src/common/lib/prisma";

export interface CreateSubjectData {
  code: string;
  name: string;
  description?: string | null;
  isNonKbm?: boolean;
}

export class SubjectRepository {
  async findAll(includeDeleted: boolean = false) {
    return prisma.subject.findMany({
      where: {
        deletedAt: includeDeleted ? { not: null } : null,
      },
      orderBy: { name: "asc" },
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

  async findByCodeIncludeDeleted(code: string) {
    return prisma.subject.findFirst({
      where: {
        code: {
          equals: code,
          mode: "insensitive",
        },
      },
    });
  }

  async create(data: CreateSubjectData) {
    return prisma.subject.create({
      data,
    });
  }

  async createMany(subjectsData: CreateSubjectData[]) {
    return prisma.$transaction(async (tx) => {
      const results = [];
      for (const data of subjectsData) {
        // Cek apakah ada record soft-deleted dengan kode yang sama
        const existing = await tx.subject.findFirst({
          where: {
            code: { equals: data.code, mode: "insensitive" },
          },
        });

        if (existing) {
          if (existing.deletedAt !== null) {
            // Restore dan update namanya
            const restored = await tx.subject.update({
              where: { id: existing.id },
              data: {
                deletedAt: null,
                name: data.name,
              },
            });
            results.push(restored);
          } else {
            // Jika aktif, abaikan saja atau abaikan bentrokan (akan divalidasi di usecase sebelumnya)
            results.push(existing);
          }
        } else {
          const subject = await tx.subject.create({
            data: {
              code: data.code,
              name: data.name,
              description: data.description,
              isNonKbm: data.isNonKbm,
            },
          });
          results.push(subject);
        }
      }
      return results;
    }, {
      maxWait: 15000,
      timeout: 60000,
    });
  }

  async update(id: string, data: Partial<CreateSubjectData>) {
    return prisma.subject.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.subject.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async deleteMany(ids: string[]) {
    return prisma.subject.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async restore(id: string, name?: string) {
    return prisma.subject.update({
      where: { id },
      data: {
        deletedAt: null,
        ...(name ? { name } : {}),
      },
    });
  }
}
