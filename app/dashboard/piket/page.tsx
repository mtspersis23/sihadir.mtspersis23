import { DashboardLayout } from "../../components/dashboard-layout";
import { PiketMonitoringClient } from "@/src/modules/attendance/components/piket-monitoring-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getPiketMonitoringListAction } from "@/src/modules/attendance/actions/piket.action";
import { redirect } from "next/navigation";

export default async function PiketMonitoringPage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const { user } = sessionRes.data;
  const hasAccess = user.role === "ADMIN" || user.role === "CURRICULUM" || user.role === "TEACHER";
  
  if (!hasAccess) {
    redirect("/dashboard");
  }

  const monitoringListRes = await getPiketMonitoringListAction();
  const monitoringList = monitoringListRes.success && monitoringListRes.data ? monitoringListRes.data : [];

  return (
    <DashboardLayout>
      <div className="flex items-center text-headline-sm font-headline-sm text-on-surface font-semibold mb-6">
        Pemantauan Kelas & Guru Piket
      </div>
      <PiketMonitoringClient
        initialList={monitoringList}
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
