import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status, Role } from "@prisma/client";

export class TeacherRepository {
  async findAll() {
    return prisma.teacher.findMany({
      include: {
        user: {
          select: {
            email: true,
          },
        },
        homeroomClass: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.teacher.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            email: true,
          },
        },
        homeroomClass: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findByNip(nip: string) {
    return prisma.teacher.findUnique({
      where: { nip },
    });
  }

  async findByUserId(userId: string) {
    return prisma.teacher.findUnique({
      where: { userId },
    });
  }

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: {
    nip?: string | null;
    name: string;
    gender: Gender;
    phone: string;
    status: Status;
    user?: {
      email: string;
      passwordHash: string;
    };
  }) {
    return prisma.$transaction(async (tx) => {
      let userId: string | undefined;

      if (data.user) {
        const user = await tx.user.create({
          data: {
            email: data.user.email,
            password: data.user.passwordHash,
            role: Role.TEACHER,
          },
        });
        userId = user.id;
      }

      return tx.teacher.create({
        data: {
          nip: data.nip || null,
          name: data.name,
          gender: data.gender,
          phone: data.phone,
          status: data.status,
          userId: userId || null,
        },
        include: {
          user: {
            select: {
              email: true,
            },
          },
        },
      });
    });
  }

  async update(
    id: string,
    data: {
      nip?: string | null;
      name: string;
      gender: Gender;
      phone: string;
      status: Status;
      user?: {
        email: string;
        passwordHash?: string;
      };
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const teacher = await tx.teacher.findUnique({
        where: { id },
      });

      if (!teacher) {
        throw new Error("Guru tidak ditemukan");
      }

      let userId = teacher.userId;

      // Handle user account updates
      if (data.user) {
        if (userId) {
          // Update existing user
          const updateData: { email: string; password?: string } = {
            email: data.user.email,
          };
          if (data.user.passwordHash) {
            updateData.password = data.user.passwordHash;
          }
          await tx.user.update({
            where: { id: userId },
            data: updateData,
          });
        } else {
          // Create new user account if it didn't exist
          if (!data.user.passwordHash) {
            throw new Error("Password wajib diisi untuk membuat akun baru");
          }
          const user = await tx.user.create({
            data: {
              email: data.user.email,
              password: data.user.passwordHash,
              role: Role.TEACHER,
            },
          });
          userId = user.id;
        }
      }

      // Update teacher profile
      return tx.teacher.update({
        where: { id },
        data: {
          nip: data.nip || null,
          name: data.name,
          gender: data.gender,
          phone: data.phone,
          status: data.status,
          userId: userId || null,
        },
        include: {
          user: {
            select: {
              email: true,
            },
          },
        },
      });
    });
  }

  async delete(id: string) {
    return prisma.$transaction(async (tx) => {
      const teacher = await tx.teacher.findUnique({
        where: { id },
      });

      if (!teacher) {
        throw new Error("Guru tidak ditemukan");
      }

      // Delete teacher first
      await tx.teacher.delete({
        where: { id },
      });

      // If associated user exists, delete user
      if (teacher.userId) {
        await tx.user.delete({
          where: { id: teacher.userId },
        });
      }

      return { success: true };
    });
  }
}
