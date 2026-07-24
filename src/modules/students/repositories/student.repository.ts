import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status } from "@prisma/client";

export class StudentRepository {
  async findAll() {
    return prisma.student.findMany({
      include: {
        enrollments: {
          include: {
            class: {
              select: {
                id: true,
                name: true,
                grade: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.student.findUnique({
      where: { id },
      include: {
        enrollments: {
          include: {
            class: {
              select: {
                id: true,
                name: true,
                grade: true,
              },
            },
          },
        },
      },
    });
  }

  async findByNis(nis: string) {
    return prisma.student.findUnique({
      where: { nis },
    });
  }

  async create(data: {
    nis: string;
    name: string;
    gender: Gender;
    status: Status;
    classId?: string | null;
  }) {
    return prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          nis: data.nis,
          name: data.name,
          gender: data.gender,
          status: data.status,
        },
      });

      if (data.classId) {
        await tx.classEnrollment.create({
          data: {
            studentId: student.id,
            classId: data.classId,
          },
        });
      }

      return tx.student.findUnique({
        where: { id: student.id },
        include: {
          enrollments: {
            include: {
              class: {
                select: {
                  id: true,
                  name: true,
                  grade: true,
                },
              },
            },
          },
        },
      });
    });
  }

  async update(
    id: string,
    data: {
      nis: string;
      name: string;
      gender: Gender;
      status: Status;
      classId?: string | null;
    }
  ) {
    return prisma.$transaction(async (tx) => {
      await tx.student.update({
        where: { id },
        data: {
          nis: data.nis,
          name: data.name,
          gender: data.gender,
          status: data.status,
        },
      });

      // Update class enrollment: delete existing, then write new
      await tx.classEnrollment.deleteMany({
        where: { studentId: id },
      });

      if (data.classId) {
        await tx.classEnrollment.create({
          data: {
            studentId: id,
            classId: data.classId,
          },
        });
      }

      return tx.student.findUnique({
        where: { id },
        include: {
          enrollments: {
            include: {
              class: {
                select: {
                  id: true,
                  name: true,
                  grade: true,
                },
              },
            },
          },
        },
      });
    });
  }

  async delete(id: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Delete Student Attendances first to prevent FK issues
      await tx.studentAttendance.deleteMany({
        where: { studentId: id },
      });

      // 2. Delete Class Enrollments
      await tx.classEnrollment.deleteMany({
        where: { studentId: id },
      });

      // 3. Delete Student
      await tx.student.delete({
        where: { id },
      });

      return { success: true };
    });
  }
}
