import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status, Role } from "@prisma/client";

export interface CreateStaffData {
  name: string;
  gender: Gender;
  phone: string;
  roleName: string;
  nip?: string | null;
  teacherId?: string | null;
  user?: {
    email: string;
    passwordHash?: string;
    role?: Role;
  };
}

export class StaffRepository {
  async findAll() {
    return prisma.staff.findMany({
      orderBy: { name: "asc" },
      include: {
        teacher: {
          include: {
            user: {
              select: {
                email: true,
                role: true,
              },
            },
          },
        },
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.staff.findUnique({
      where: { id },
      include: {
        teacher: {
          include: {
            user: {
              select: {
                email: true,
                role: true,
              },
            },
          },
        },
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findByTeacherId(teacherId: string) {
    return prisma.staff.findUnique({
      where: { teacherId },
    });
  }

  async findByNip(nip: string) {
    return prisma.staff.findUnique({
      where: { nip },
    });
  }

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: CreateStaffData) {
    return prisma.$transaction(async (tx) => {
      let userId: string | undefined;

      if (data.user) {
        const user = await tx.user.create({
          data: {
            email: data.user.email,
            password: data.user.passwordHash!,
            role: data.user.role!,
          },
        });
        userId = user.id;
      }

      let finalTeacherId = data.teacherId;

      // If not linked to an existing teacher, auto-create a placeholder Teacher profile
      if (!finalTeacherId) {
        let initials = data.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase();
        
        if (!initials || initials.length < 2) {
          initials = data.name.slice(0, 3).toUpperCase();
        }

        initials = initials.replace(/[^A-Z]/g, "");
        if (initials.length < 2) initials = "ST";

        let code = initials;
        let counter = 1;
        while (true) {
          const existingCode = await tx.teacher.findUnique({
            where: { code },
          });
          if (!existingCode) break;
          code = `${initials}${counter}`;
          counter++;
        }

        const autoTeacher = await tx.teacher.create({
          data: {
            name: data.name,
            gender: data.gender,
            phone: data.phone,
            nip: data.nip || null,
            code,
            userId: userId || null,
            isPlaceholder: true,
          },
        });
        finalTeacherId = autoTeacher.id;
      } else {
        // Auto-promote teacher role to STAFF if it was TEACHER
        const teacher = await tx.teacher.findUnique({
          where: { id: finalTeacherId },
          select: { userId: true },
        });
        if (teacher && teacher.userId) {
          const user = await tx.user.findUnique({
            where: { id: teacher.userId },
          });
          if (user && user.role === Role.TEACHER) {
            await tx.user.update({
              where: { id: teacher.userId },
              data: { role: Role.STAFF },
            });
          }
        }
      }

      return tx.staff.create({
        data: {
          name: data.name,
          gender: data.gender,
          phone: data.phone,
          roleName: data.roleName,
          nip: data.nip || null,
          teacherId: finalTeacherId,
          userId: userId || null,
        },
        include: {
          teacher: {
            include: {
              user: {
                select: {
                  email: true,
                  role: true,
                },
              },
            },
          },
          user: {
            select: {
              email: true,
              role: true,
            },
          },
        },
      });
    });
  }

  async update(
    id: string,
    data: Partial<CreateStaffData> & {
      user?: {
        email: string;
        passwordHash?: string;
        role?: Role;
      };
    }
  ) {
    return prisma.$transaction(async (tx) => {
      const staff = await tx.staff.findUnique({
        where: { id },
      });

      if (!staff) {
        throw new Error("Staff tidak ditemukan");
      }

      let userId = staff.userId;

      // Handle user account updates
      if (data.user) {
        if (userId) {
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
          if (!data.user.passwordHash) {
            throw new Error("Password wajib diisi untuk membuat akun baru");
          }
          const user = await tx.user.create({
            data: {
              email: data.user.email,
              password: data.user.passwordHash,
              role: data.user.role || Role.STAFF,
            },
          });
          userId = user.id;
        }
      }

      let finalTeacherId = data.teacherId;
      const oldTeacherId = staff.teacherId;

      if (finalTeacherId === null) {
        // Unlinking dual-role: we must generate/keep a placeholder Teacher profile
        let createNewPlaceholder = true;

        if (oldTeacherId) {
          const scheduleCount = await tx.masterSchedule.count({
            where: { teacherId: oldTeacherId },
          });

          // If old teacher has no schedules, just reuse it as placeholder
          if (scheduleCount === 0) {
            finalTeacherId = oldTeacherId;
            createNewPlaceholder = false;
          }
        }

        if (createNewPlaceholder) {
          let initials = (data.name || staff.name)
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
          
          if (!initials || initials.length < 2) {
            initials = (data.name || staff.name).slice(0, 3).toUpperCase();
          }

          initials = initials.replace(/[^A-Z]/g, "");
          if (initials.length < 2) initials = "ST";

          let code = initials;
          let counter = 1;
          while (true) {
            const existingCode = await tx.teacher.findUnique({
              where: { code },
            });
            if (!existingCode) break;
            code = `${initials}${counter}`;
            counter++;
          }

          const autoTeacher = await tx.teacher.create({
            data: {
              name: data.name || staff.name,
              gender: data.gender || staff.gender,
              phone: data.phone || staff.phone,
              nip: data.nip || staff.nip,
              code,
              userId: userId || null,
              isPlaceholder: true,
            },
          });
          finalTeacherId = autoTeacher.id;

          if (oldTeacherId) {
            const scheduleCount = await tx.masterSchedule.count({
              where: { teacherId: oldTeacherId },
            });
            if (scheduleCount === 0) {
              await tx.teacher.delete({
                where: { id: oldTeacherId },
              });
            }
          }
        }
      } else if (finalTeacherId && finalTeacherId !== oldTeacherId) {
        // Changed to a different teacher profile: clean up the old one if unused
        if (oldTeacherId) {
          const scheduleCount = await tx.masterSchedule.count({
            where: { teacherId: oldTeacherId },
          });
          if (scheduleCount === 0) {
            await tx.teacher.delete({
              where: { id: oldTeacherId },
            });
          }
        }

        // Auto-promote teacher role to STAFF if it was TEACHER
        const teacher = await tx.teacher.findUnique({
          where: { id: finalTeacherId },
          select: { userId: true },
        });
        if (teacher && teacher.userId) {
          const user = await tx.user.findUnique({
            where: { id: teacher.userId },
          });
          if (user && user.role === Role.TEACHER) {
            await tx.user.update({
              where: { id: teacher.userId },
              data: { role: Role.STAFF },
            });
          }
        }
      } else {
        finalTeacherId = oldTeacherId || undefined;
      }

      // Sync name, gender, phone of the teacher record if it is linked
      const teacherToSyncId = finalTeacherId || oldTeacherId;
      if (teacherToSyncId) {
        await tx.teacher.update({
          where: { id: teacherToSyncId },
          data: {
            name: data.name !== undefined ? data.name : undefined,
            gender: data.gender !== undefined ? data.gender : undefined,
            phone: data.phone !== undefined ? data.phone : undefined,
            nip: data.nip !== undefined ? data.nip : undefined,
          },
        });
      }

      // Update staff profile
      return tx.staff.update({
        where: { id },
        data: {
          name: data.name,
          gender: data.gender,
          phone: data.phone,
          roleName: data.roleName,
          nip: data.nip !== undefined ? data.nip : undefined,
          teacherId: finalTeacherId !== undefined ? finalTeacherId : undefined,
          userId: userId !== undefined ? userId : undefined,
        },
        include: {
          teacher: {
            include: {
              user: {
                select: {
                  email: true,
                  role: true,
                },
              },
            },
          },
          user: {
            select: {
              email: true,
              role: true,
            },
          },
        },
      });
    });
  }

  async delete(id: string) {
    return prisma.$transaction(async (tx) => {
      const staff = await tx.staff.findUnique({
        where: { id },
      });

      if (staff?.teacherId) {
        const teacher = await tx.teacher.findUnique({
          where: { id: staff.teacherId },
          select: { userId: true },
        });
        if (teacher && teacher.userId) {
          const user = await tx.user.findUnique({
            where: { id: teacher.userId },
          });
          if (user && user.role === Role.STAFF) {
            await tx.user.update({
              where: { id: teacher.userId },
              data: { role: Role.TEACHER },
            });
          }
        }
      }

      const deletedStaff = await tx.staff.delete({
        where: { id },
      });

      if (staff?.userId) {
        await tx.user.delete({
          where: { id: staff.userId },
        });
      }

      // Clean up linked teacher placeholder profile if it is unused
      if (staff?.teacherId) {
        const scheduleCount = await tx.masterSchedule.count({
          where: { teacherId: staff.teacherId },
        });
        if (scheduleCount === 0) {
          await tx.teacher.delete({
            where: { id: staff.teacherId },
          });
        }
      }

      return deletedStaff;
    });
  }
}
