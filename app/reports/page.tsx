import { DashboardLayout } from "../components/dashboard-layout";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getReportFiltersDataAction } from "@/src/modules/reports/actions/report.action";
import { ReportClient } from "@/src/modules/reports/components/report-client";
import { prisma } from "@/src/common/lib/prisma";
import { redirect } from "next/navigation";

export default async function ReportsPage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  // Load teacher details with homeroom class relationship if applicable
  let teacherDetail = null;
  if (sessionRes.data.teacher) {
    teacherDetail = await prisma.teacher.findUnique({
      where: { id: sessionRes.data.teacher.id },
      include: {
        homeroomClass: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  const filtersRes = await getReportFiltersDataAction();
  const classes = filtersRes.success && filtersRes.data ? filtersRes.data.classes : [];
  const subjects = filtersRes.success && filtersRes.data ? filtersRes.data.subjects : [];

  const currentUser = {
    id: sessionRes.data.user.id,
    role: sessionRes.data.user.role,
    teacher: teacherDetail
      ? {
          id: teacherDetail.id,
          name: teacherDetail.name,
          homeroomClass: teacherDetail.homeroomClass,
        }
      : null,
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <ReportClient
          classes={classes}
          subjects={subjects}
          currentUser={currentUser}
        />
      </div>
    </DashboardLayout>
  );
}
