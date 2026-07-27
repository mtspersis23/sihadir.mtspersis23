import { prisma } from "@/src/common/lib/prisma";
import { StudentAttendanceStatus } from "@prisma/client";

export interface ReportFilter {
  startDate: Date;
  endDate: Date;
  classId?: string | null;
  subjectId?: string | null;
  teacherId?: string | null;       // Filter by teacher's taught subjects
  homeroomClassId?: string | null; // Homeroom class: see all subject records for this class
}

export class ReportRepository {
  async getStudentAttendanceSummary(filter: ReportFilter) {
    const { startDate, endDate, classId, subjectId, teacherId, homeroomClassId } = filter;

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Build the query conditions dynamically
    const whereCondition: any = {
      dailyAssignment: {
        date: { gte: start, lte: end },
      },
    };

    // If teacherId is set and NOT a homeroom override, restrict to subjects taught by this teacher
    if (teacherId && !homeroomClassId) {
      whereCondition.dailyAssignment.assignedTeacherId = teacherId;
    }

    // Homeroom teacher class filter (overrides standard teacher filter for their specific class)
    if (homeroomClassId) {
      whereCondition.dailyAssignment.classId = homeroomClassId;
    } else if (classId) {
      whereCondition.dailyAssignment.classId = classId;
    }

    if (subjectId) {
      whereCondition.dailyAssignment.subjectId = subjectId;
    }

    const records = await prisma.studentAttendance.findMany({
      where: whereCondition,
      include: {
        student: true,
        dailyAssignment: {
          include: {
            class: true,
            subject: true,
            assignedTeacher: true,
          },
        },
      },
      orderBy: {
        dailyAssignment: {
          date: "desc",
        },
      },
    });

    return records;
  }
}
