"use server";

import { GetAttendanceSummaryUseCase } from "../use-cases/get-attendance-summary.use-case";
import { ReportFilter } from "../repositories/report.repository";
import { prisma } from "@/src/common/lib/prisma";

const summaryUseCase = new GetAttendanceSummaryUseCase();

export async function getAttendanceReportAction(filter: {
  startDate: string;
  endDate: string;
  classId?: string | null;
  subjectId?: string | null;
  teacherId?: string | null;
  homeroomClassId?: string | null;
}) {
  try {
    const data = await summaryUseCase.execute({
      startDate: new Date(filter.startDate),
      endDate: new Date(filter.endDate),
      classId: filter.classId,
      subjectId: filter.subjectId,
      teacherId: filter.teacherId,
      homeroomClassId: filter.homeroomClassId,
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function getReportFiltersDataAction() {
  try {
    const [classes, subjects] = await Promise.all([
      prisma.class.findMany({ orderBy: { name: "asc" } }),
      prisma.subject.findMany({ orderBy: { name: "asc" } }),
    ]);
    return { success: true, data: { classes, subjects } };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
