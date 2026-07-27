import { prisma } from "@/src/common/lib/prisma";

export interface DashboardStatsResult {
  totalStudents: number;
  totalTeachers: number;
  totalStaff: number;
  totalClasses: number;
  studentAttendanceRate: number;
  teacherAttendanceRate: number;
  recentAttendances: Array<{
    id: string;
    studentName: string;
    className: string;
    status: string;
    time: string;
  }>;
  todaySchedules: Array<{
    id: string;
    time: string;
    periodNumber: number;
    subjectName: string;
    className: string;
    teacherName: string;
    teacherCode: string;
  }>;
}

export class GetDashboardStatsUseCase {
  async execute(): Promise<DashboardStatsResult> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // 1. Core Counts
    const [totalStudents, totalTeachers, totalStaff, totalClasses] = await Promise.all([
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.teacher.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({ where: { role: "STAFF" } }), // Temporary count until Staff model is active
      prisma.class.count(),
    ]);

    // 2. Attendance Rates for Today
    const [studentTotal, studentPresent, teacherTotal, teacherPresent] = await Promise.all([
      prisma.studentAttendance.count({
        where: {
          dailyAssignment: {
            date: { gte: today, lt: tomorrow },
          },
        },
      }),
      prisma.studentAttendance.count({
        where: {
          dailyAssignment: {
            date: { gte: today, lt: tomorrow },
          },
          status: { in: ["PRESENT", "LATE"] },
        },
      }),
      prisma.teacherAttendance.count({
        where: {
          dailyAssignment: {
            date: { gte: today, lt: tomorrow },
          },
        },
      }),
      prisma.teacherAttendance.count({
        where: {
          dailyAssignment: {
            date: { gte: today, lt: tomorrow },
          },
          status: "PRESENT",
        },
      }),
    ]);

    const studentAttendanceRate = studentTotal > 0 ? Math.round((studentPresent / studentTotal) * 100) : 0;
    const teacherAttendanceRate = teacherTotal > 0 ? Math.round((teacherPresent / teacherTotal) * 100) : 0;

    // 3. Recent Student Attendance (last 5)
    const recentDb = await prisma.studentAttendance.findMany({
      take: 5,
      orderBy: { id: "desc" },
      where: {
        dailyAssignment: {
          date: { gte: today, lt: tomorrow },
        },
      },
      include: {
        student: true,
        dailyAssignment: {
          include: {
            class: true,
          },
        },
      },
    });

    const recentAttendances = recentDb.map((att) => ({
      id: att.id,
      studentName: att.student.name,
      className: att.dailyAssignment.class.name,
      status: att.status,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " AM", // placeholder fallback
    }));

    // 4. Today's Schedules (Daily Assignments)
    const schedulesDb = await prisma.dailyAssignment.findMany({
      where: {
        date: { gte: today, lt: tomorrow },
      },
      include: {
        period: true,
        class: true,
        subject: true,
        originalTeacher: true,
        assignedTeacher: true,
      },
      orderBy: {
        period: {
          periodNumber: "asc",
        },
      },
    });

    const todaySchedules = schedulesDb.map((sched) => ({
      id: sched.id,
      time: `${sched.period.startTime} - ${sched.period.endTime}`,
      periodNumber: sched.period.periodNumber || 0,
      subjectName: sched.subject.name,
      className: sched.class.name,
      teacherName: sched.originalTeacher.name,
      teacherCode: sched.originalTeacher.code || sched.originalTeacher.name.slice(0, 3).toUpperCase(),
    }));

    return {
      totalStudents,
      totalTeachers,
      totalStaff,
      totalClasses,
      studentAttendanceRate,
      teacherAttendanceRate,
      recentAttendances,
      todaySchedules,
    };
  }
}
