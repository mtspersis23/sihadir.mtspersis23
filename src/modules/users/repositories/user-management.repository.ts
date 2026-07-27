import { prisma } from "@/src/common/lib/prisma";
import { Role } from "@prisma/client";

export class UserManagementRepository {
  async findAll() {
    return prisma.user.findMany({
      orderBy: { email: "asc" },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: { email: string; passwordHash: string; role: Role }) {
    return prisma.user.create({
      data: {
        email: data.email,
        password: data.passwordHash,
        role: data.role,
      },
    });
  }

  async updateRole(id: string, role: Role) {
    return prisma.user.update({
      where: { id },
      data: { role },
    });
  }

  async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }
}
