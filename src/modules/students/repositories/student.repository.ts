import { prisma } from "@/src/common/lib/prisma";
import { Gender, Status } from "@prisma/client";
import { randomUUID } from "crypto";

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

  async findByNis(nis: string | null) {
    if (!nis) return null;
    return prisma.student.findFirst({
      where: { nis },
    });
  }

  async create(data: {
    nis?: string | null;
    name: string;
    gender: Gender;
    status: Status;
    classId?: string | null;
    nisn?: string | null;
    birthPlace?: string | null;
    birthDate?: Date | null;
    nik?: string | null;
    phone?: string | null;
    fatherName?: string | null;
    motherName?: string | null;
    parentPhone?: string | null;
  }) {
    return prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          nis: data.nis,
          name: data.name,
          gender: data.gender,
          status: data.status,
          nisn: data.nisn,
          birthPlace: data.birthPlace,
          birthDate: data.birthDate,
          nik: data.nik,
          phone: data.phone,
          fatherName: data.fatherName,
          motherName: data.motherName,
          parentPhone: data.parentPhone,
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
      nis?: string | null;
      name: string;
      gender: Gender;
      status: Status;
      classId?: string | null;
      nisn?: string | null;
      birthPlace?: string | null;
      birthDate?: Date | null;
      nik?: string | null;
      phone?: string | null;
      fatherName?: string | null;
      motherName?: string | null;
      parentPhone?: string | null;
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
          nisn: data.nisn,
          birthPlace: data.birthPlace,
          birthDate: data.birthDate,
          nik: data.nik,
          phone: data.phone,
          fatherName: data.fatherName,
          motherName: data.motherName,
          parentPhone: data.parentPhone,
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

  async createManyWithEnrollments(studentsData: Array<{
    nis?: string | null;
    name: string;
    gender: Gender;
    status: Status;
    nisn?: string | null;
    birthPlace?: string | null;
    birthDate?: Date | null;
    nik?: string | null;
    phone?: string | null;
    fatherName?: string | null;
    motherName?: string | null;
    parentPhone?: string | null;
    classId?: string | null;
  }>) {
    return prisma.$transaction(async (tx) => {
      const students = [];
      const enrollments = [];

      for (const data of studentsData) {
        const studentId = randomUUID();
        students.push({
          id: studentId,
          nis: data.nis,
          name: data.name,
          gender: data.gender,
          status: data.status,
          nisn: data.nisn,
          birthPlace: data.birthPlace,
          birthDate: data.birthDate,
          nik: data.nik,
          phone: data.phone,
          fatherName: data.fatherName,
          motherName: data.motherName,
          parentPhone: data.parentPhone,
        });

        if (data.classId) {
          enrollments.push({
            id: randomUUID(),
            studentId: studentId,
            classId: data.classId,
          });
        }
      }

      if (students.length > 0) {
        await tx.student.createMany({ data: students });
      }
      if (enrollments.length > 0) {
        await tx.classEnrollment.createMany({ data: enrollments });
      }

      return students;
    }, {
      timeout: 30000, // 30 seconds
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

  async deleteMany(ids: string[]) {
    return prisma.$transaction(async (tx) => {
      // 1. Delete Student Attendances for all ids
      await tx.studentAttendance.deleteMany({
        where: { studentId: { in: ids } },
      });

      // 2. Delete Class Enrollments
      await tx.classEnrollment.deleteMany({
        where: { studentId: { in: ids } },
      });

      // 3. Delete Students
      await tx.student.deleteMany({
        where: { id: { in: ids } },
      });

      return { success: true };
    });
  }
}
