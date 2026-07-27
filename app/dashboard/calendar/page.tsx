import { DashboardLayout } from "../../components/dashboard-layout";
import { AcademicCalendarClient } from "@/src/modules/academic-calendar/components/academic-calendar-client";
import { AcademicEventRepository } from "@/src/modules/academic-calendar/repositories/academic-event.repository";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

const repo = new AcademicEventRepository();

export default async function AcademicCalendarPage() {
  const sessionRes = await getCurrentSessionAction();
  const userRole = sessionRes.data?.user.role || "TEACHER";
  const events = await repo.findAll();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <AcademicCalendarClient initialEvents={events} userRole={userRole} />
      </div>
    </DashboardLayout>
  );
}
