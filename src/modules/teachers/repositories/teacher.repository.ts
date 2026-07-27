import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status, Role } from "@prisma/client";

export class TeacherRepository {
  async findAll(includeDeleted: boolean = false, includePlaceholders: boolean = true) {
    return prisma.teacher.findMany({
      where: {
        deletedAt: includeDeleted ? { not: null } : null,
        ...(includePlaceholders ? {} : { isPlaceholder: false }),
      },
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

  async findByCode(code: string) {
    return prisma.teacher.findUnique({
      where: { code },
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

  async findByEmailIncludeDeleted(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        teacher: true,
      },
    });
    return user?.teacher || null;
  }

  async restore(id: string, data?: {
    code: string;
    nip?: string | null;
    name: string;
    gender: Gender;
    phone: string;
  }) {
    return prisma.teacher.update({
      where: { id },
      data: {
        deletedAt: null,
        status: Status.ACTIVE,
        ...(data ? {
          code: data.code,
          nip: data.nip,
          name: data.name,
          gender: data.gender,
          phone: data.phone,
        } : {}),
      },
    });
  }

  async create(data: {
    code: string;
    nip?: string | null;
    name: string;
    gender: Gender;
    phone: string;
    status: Status;
    user?: {
      email: string;
      passwordHash: string;
      role: Role;
    };
  }) {
    return prisma.$transaction(async (tx) => {
      let userId: string | undefined;

      if (data.user) {
        const user = await tx.user.create({
          data: {
            email: data.user.email,
            password: data.user.passwordHash,
            role: data.user.role,
          },
        });
        userId = user.id;
      }

      return tx.teacher.create({
        data: {
          code: data.code,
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

  async createMany(teachersData: Array<{
    code: string;
    nip?: string | null;
    name: string;
    gender: Gender;
    phone: string;
    status: Status;
    user?: {
      email: string;
      passwordHash: string;
    };
  }>) {
    return prisma.$transaction(async (tx) => {
      const results = [];
      for (const data of teachersData) {
        let userId: string | undefined;
        let existingTeacherId: string | undefined;

        if (data.user) {
          const existingUser = await tx.user.findUnique({
            where: { email: data.user.email },
            include: { teacher: true },
          });

          if (existingUser) {
            userId = existingUser.id;
            if (existingUser.teacher && existingUser.teacher.deletedAt !== null) {
              existingTeacherId = existingUser.teacher.id;
            }
          } else {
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

        if (existingTeacherId) {
          const teacher = await tx.teacher.update({
            where: { id: existingTeacherId },
            data: {
              deletedAt: null,
              status: Status.ACTIVE,
              code: data.code,
              nip: data.nip || null,
              name: data.name,
              gender: data.gender,
              phone: data.phone,
            },
            include: {
              user: {
                select: {
                  email: true,
                },
              },
            },
          });
          results.push(teacher);
        } else {
          const teacher = await tx.teacher.create({
            data: {
              code: data.code,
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
          results.push(teacher);
        }
      }
      return results;
    }, {
      maxWait: 15000,
      timeout: 60000, // 60 seconds timeout
    });
  }

  async update(
    id: string,
    data: {
      code: string;
      nip?: string | null;
      name: string;
      gender: Gender;
      phone: string;
      status: Status;
      user?: {
        email: string;
        passwordHash?: string;
        role?: Role;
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
          const updateData: { email: string; password?: string; role?: Role } = {
            email: data.user.email,
          };
          if (data.user.passwordHash) {
            updateData.password = data.user.passwordHash;
          }
          if (data.user.role) {
            updateData.role = data.user.role;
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
              role: data.user.role || Role.TEACHER,
            },
          });
          userId = user.id;
        }
      }

      // Update teacher profile
      return tx.teacher.update({
        where: { id },
        data: {
          code: data.code,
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
    const teacher = await prisma.teacher.findUnique({
      where: { id },
    });

    if (!teacher) {
      throw new Error("Guru tidak ditemukan");
    }

    await prisma.teacher.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: Status.INACTIVE,
      },
    });

    return { success: true };
  }
}
