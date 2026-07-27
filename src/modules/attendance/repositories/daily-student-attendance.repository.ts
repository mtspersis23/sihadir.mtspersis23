import { prisma } from "@/src/common/lib/prisma";
import { StudentAttendanceStatus } from "@prisma/client";

export class DailyStudentAttendanceRepository {
  /**
   * Find a daily student attendance record by student and date.
   */
  async findByStudentAndDate(studentId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyStudentAttendance.findFirst({
      where: {
        studentId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  /**
   * Find all student enrollments and daily attendance records for a class on a date.
   */
  async findByClassAndDate(classId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all students enrolled in the class
    const enrollments = await prisma.classEnrollment.findMany({
      where: { classId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            nis: true,
          },
        },
      },
      orderBy: {
        student: {
          name: "asc",
        },
      },
    });

    // Get existing daily student attendance records for this date and class
    const attendances = await prisma.dailyStudentAttendance.findMany({
      where: {
        classId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    // Merge enrollments with attendance records (implicitly default to null if not stored)
    return enrollments.map((env) => {
      const attendance = attendances.find((a) => a.studentId === env.student.id);
      return {
        student: env.student,
        attendance: attendance || null,
      };
    });
  }

  /**
   * Bulk save or update daily student attendance records.
   * If a student's status is PRESENT, delete their daily attendance record (keeping DB thin).
   */
  async saveClassDailyAttendances(params: {
    classId: string;
    date: Date;
    recordedById: string | null;
    records: { studentId: string; status: StudentAttendanceStatus; notes?: string | null }[];
  }) {
    const startOfDay = new Date(params.date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(params.date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.$transaction(async (tx) => {
      for (const record of params.records) {
        // Find existing record
        const existing = await tx.dailyStudentAttendance.findFirst({
          where: {
            studentId: record.studentId,
            date: {
              gte: startOfDay,
              lte: endOfDay,
            },
          },
        });

        if (record.status === StudentAttendanceStatus.PRESENT) {
          // If status is PRESENT, we delete any existing daily absent record
          if (existing) {
            await tx.dailyStudentAttendance.delete({
              where: { id: existing.id },
            });
          }
        } else {
          // If status is not PRESENT (SICK, EXCUSED, ABSENT), upsert it
          if (existing) {
            await tx.dailyStudentAttendance.update({
              where: { id: existing.id },
              data: {
                status: record.status,
                notes: record.notes || null,
                recordedById: params.recordedById,
              },
            });
          } else {
            await tx.dailyStudentAttendance.create({
              data: {
                studentId: record.studentId,
                classId: params.classId,
                date: startOfDay,
                status: record.status,
                notes: record.notes || null,
                recordedById: params.recordedById,
              },
            });
          }
        }
      }
    });
  }

  /**
   * Propagate daily student absences (SICK, EXCUSED, ABSENT) to all child daily assignments (JP classes).
   */
  async propagateToChildAttendances(params: {
    classId: string;
    date: Date;
    records: { studentId: string; status: StudentAttendanceStatus; notes?: string | null }[];
  }) {
    const startOfDay = new Date(params.date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(params.date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all assignments for this class today
    const assignments = await prisma.dailyAssignment.findMany({
      where: {
        classId: params.classId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      select: { id: true },
    });

    if (assignments.length === 0) return;

    const assignmentIds = assignments.map((a) => a.id);

    await prisma.$transaction(async (tx) => {
      for (const record of params.records) {
        for (const assignmentId of assignmentIds) {
          if (record.status === StudentAttendanceStatus.PRESENT) {
            // Delete child attendance record if present (so teacher can mark them normally)
            // or if it was previously created as absent by propagation.
            const existingChild = await tx.studentAttendance.findUnique({
              where: {
                dailyAssignmentId_studentId: {
                  dailyAssignmentId: assignmentId,
                  studentId: record.studentId,
                },
              },
            });

            if (existingChild) {
              await tx.studentAttendance.delete({
                where: { id: existingChild.id },
              });
            }
          } else {
            // Upsert as sick/excused/absent to child record
            await tx.studentAttendance.upsert({
              where: {
                dailyAssignmentId_studentId: {
                  dailyAssignmentId: assignmentId,
                  studentId: record.studentId,
                },
              },
              update: {
                status: record.status,
                notes: record.notes || null,
              },
              create: {
                dailyAssignmentId: assignmentId,
                studentId: record.studentId,
                status: record.status,
                notes: record.notes || null,
              },
            });
          }
        }
      }
    });
  }
}
