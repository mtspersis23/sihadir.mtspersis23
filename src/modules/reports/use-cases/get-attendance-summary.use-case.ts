import { ReportRepository, ReportFilter } from "../repositories/report.repository";

export class GetAttendanceSummaryUseCase {
  constructor(private repo = new ReportRepository()) {}

  async execute(filter: ReportFilter) {
    const records = await this.repo.getStudentAttendanceSummary(filter);

    let present = 0;
    let late = 0;
    let sick = 0;
    let excused = 0;
    let absent = 0;

    // Daily trend map
    const trendMap: Record<string, { date: string; present: number; sick: number; excused: number; absent: number }> = {};

    const list = records.map((rec) => {
      const status = rec.status;
      if (status === "PRESENT") present++;
      else if (status === "LATE") late++;
      else if (status === "SICK") sick++;
      else if (status === "EXCUSED") excused++;
      else if (status === "ABSENT") absent++;

      const dateKey = rec.dailyAssignment.date.toISOString().split("T")[0];
      if (!trendMap[dateKey]) {
        trendMap[dateKey] = {
          date: new Date(rec.dailyAssignment.date).toLocaleDateString("id-ID", { day: "numeric" }),
          present: 0,
          sick: 0,
          excused: 0,
          absent: 0,
        };
      }

      if (status === "PRESENT" || status === "LATE") {
        trendMap[dateKey].present++;
      } else if (status === "SICK") {
        trendMap[dateKey].sick++;
      } else if (status === "EXCUSED") {
        trendMap[dateKey].excused++;
      } else if (status === "ABSENT") {
        trendMap[dateKey].absent++;
      }

      return {
        id: rec.id,
        date: rec.dailyAssignment.date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        studentName: rec.student.name,
        className: rec.dailyAssignment.class.name,
        subjectName: rec.dailyAssignment.subject.name,
        teacherName: rec.dailyAssignment.assignedTeacher.name,
        status: rec.status,
        notes: rec.notes ?? "",
      };
    });

    const trend = Object.values(trendMap).sort((a, b) => Number(a.date) - Number(b.date));

    return {
      stats: {
        present: present + late,
        sick,
        excused,
        absent,
        total: records.length,
      },
      trend,
      list,
    };
  }
}
