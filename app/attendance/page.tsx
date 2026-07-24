import { DashboardLayout } from "../components/dashboard-layout";
import { AttendanceClient } from "@/src/modules/attendance/components/attendance-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getTodayAssignmentsAction } from "@/src/modules/attendance/actions/attendance.action";
import { redirect } from "next/navigation";

export default async function AttendancePage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const assignmentsRes = await getTodayAssignmentsAction();
  const assignments = assignmentsRes.success && assignmentsRes.data ? assignmentsRes.data : [];

  return (
    <DashboardLayout>
      <div className="flex items-center text-headline-sm font-headline-sm text-on-surface font-semibold mb-6">
        Absensi Kelas Hari Ini
      </div>
      <AttendanceClient
        initialAssignments={assignments}
        currentUser={{
          id: sessionRes.data.user.id,
          email: sessionRes.data.user.email,
          role: sessionRes.data.user.role,
          teacher: sessionRes.data.teacher,
        }}
      />
    </DashboardLayout>
  );
}
