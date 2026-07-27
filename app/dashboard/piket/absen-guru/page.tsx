import { DashboardLayout } from "../../../components/dashboard-layout";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getDailyTeacherAttendanceListAction } from "@/src/modules/attendance/actions/daily-teacher-attendance.action";
import { DailyTeacherAttendanceClient } from "@/src/modules/attendance/components/daily-teacher-attendance-client";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";
import { redirect } from "next/navigation";

const checkDateAvailability = new CheckDateAvailabilityUseCase();

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function DailyTeacherAttendancePage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const { user, teacher } = sessionRes.data;
  const hasAccess =
    user.role === "ADMIN" ||
    user.role === "CURRICULUM" ||
    user.role === "TEACHER" ||
    user.role === "STAFF";

  if (!hasAccess) {
    redirect("/dashboard");
  }

  const defaultDateStr = new Date().toLocaleDateString("en-CA");
  const dateString = resolvedSearchParams.date || defaultDateStr;

  // Check if the selected date is a school day
  const selectedDate = new Date(dateString);
  selectedDate.setHours(12, 0, 0, 0); // Normalize to midday to avoid TZ issues
  const availability = await checkDateAvailability.execute(selectedDate);

  const holidayInfo = !availability.isSchoolDay
    ? {
        title: availability.event?.title ?? "Libur Mingguan",
        eventType: availability.event?.eventType ?? "HOLIDAY",
        description: availability.event?.description ?? null,
      }
    : null;

  const attendanceListRes = await getDailyTeacherAttendanceListAction(dateString);
  const initialList = attendanceListRes.success && attendanceListRes.data ? attendanceListRes.data : [];

  const isPiketExempt = user.role === "ADMIN" || user.role === "CURRICULUM";
  const currentUserTeacherId = teacher?.id || null;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <DailyTeacherAttendanceClient
          initialList={initialList}
          currentDateString={dateString}
          currentUserTeacherId={currentUserTeacherId}
          isPiketExempt={isPiketExempt}
          holidayInfo={holidayInfo}
          currentUserRole={user.role}
        />
      </div>
    </DashboardLayout>
  );
}

