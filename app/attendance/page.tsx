import { DashboardLayout } from "../components/dashboard-layout";
import { AttendanceClient } from "@/src/modules/attendance/components/attendance-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getTodayAssignmentsAction } from "@/src/modules/attendance/actions/attendance.action";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";
import { redirect } from "next/navigation";

const checkDateAvailability = new CheckDateAvailabilityUseCase();

const EVENT_TYPE_ICONS: Record<string, string> = {
  HOLIDAY: "celebration",
  NON_KBM: "luggage",
  EXAM: "edit_document",
  OTHER: "event_note",
};

const EVENT_TYPE_LABELS: Record<string, string> = {
  HOLIDAY: "Hari Libur",
  NON_KBM: "Kegiatan Non-KBM",
  EXAM: "Pekan Ujian",
  OTHER: "Agenda Akademik",
};

export default async function AttendancePage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  // Check if today is a school day
  const today = new Date();
  const availability = await checkDateAvailability.execute(today);

  // If not a school day, show event info banner instead of attendance
  if (!availability.isSchoolDay) {
    const eventIcon = availability.event
      ? EVENT_TYPE_ICONS[availability.event.eventType] ?? "event_busy"
      : "event_busy";
    const eventTypeLabel = availability.event
      ? EVENT_TYPE_LABELS[availability.event.eventType] ?? "Agenda Akademik"
      : "Libur Mingguan";

    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto mt-16 flex flex-col items-center text-center px-4">
          <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center mb-6 shadow-inner">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant">
              {eventIcon}
            </span>
          </div>
          <span className="text-label-md font-label-md px-3 py-1 rounded-full bg-error-container text-error mb-3">
            KBM Nonaktif
          </span>
          <h2 className="text-headline-md font-headline-md text-on-surface font-bold mb-2">
            {availability.event?.title ?? "Libur Mingguan"}
          </h2>
          <p className="text-body-md text-on-surface-variant mb-1">
            {eventTypeLabel}
          </p>
          {availability.event?.description && (
            <p className="text-body-sm text-on-surface-variant opacity-70 mb-6 max-w-sm">
              {availability.event.description}
            </p>
          )}
          {!availability.event?.description && (
            <p className="text-body-sm text-on-surface-variant opacity-70 mb-6">
              Tidak ada jadwal absensi pada hari ini. Sampai jumpa di hari KBM efektif berikutnya!
            </p>
          )}
          <p className="text-label-sm text-on-surface-variant opacity-50">
            {today.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const assignmentsRes = await getTodayAssignmentsAction();
  const assignments = assignmentsRes.success && assignmentsRes.data ? assignmentsRes.data : [];

  return (
    <DashboardLayout>
      <div className="flex items-center text-headline-sm font-headline-sm text-on-surface font-semibold mb-6">
        Absen Kelas Hari Ini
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
