import { DashboardLayout } from "../../components/dashboard-layout";
import { PiketMonitoringClient } from "@/src/modules/attendance/components/piket-monitoring-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getPiketMonitoringListAction, checkPiketCheckedInAction } from "@/src/modules/attendance/actions/piket.action";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";
import { redirect } from "next/navigation";

const checkDateAvailability = new CheckDateAvailabilityUseCase();

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function PiketMonitoringPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const { user } = sessionRes.data;
  const hasAccess =
    user.role === "ADMIN" ||
    user.role === "CURRICULUM" ||
    user.role === "TEACHER" ||
    user.role === "STAFF";
  
  if (!hasAccess) {
    redirect("/dashboard");
  }

  // Check if piket user has registered their own attendance today
  const checkInRes = await checkPiketCheckedInAction();
  const isPiketAlreadyCheckedIn = checkInRes.success ? checkInRes.checkedIn : false;

  if (!isPiketAlreadyCheckedIn) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto my-16 bg-surface-container-lowest border border-outline-variant p-8 rounded-2xl shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 mx-auto animate-pulse">
            <span className="material-symbols-outlined text-[36px]">lock</span>
          </div>
          <div className="space-y-2">
            <h3 className="text-headline-sm font-bold text-on-surface">Akses Ditangguhkan</h3>
            <p className="text-body-sm text-on-surface-variant leading-relaxed">
              Anda terdeteksi sebagai Guru/Staff Piket hari ini, tetapi belum menandai kehadiran diri Anda sendiri di sekolah.
            </p>
            <p className="text-body-xs text-on-surface-variant/80">
              Harap lakukan absensi mandiri terlebih dahulu di menu <strong>Absen Guru Harian</strong> untuk membuka akses halaman pemantauan piket ini.
            </p>
          </div>
          <div className="pt-2">
            <a
              href="/dashboard/piket/absen-guru"
              className="inline-flex items-center justify-center w-full px-5 py-2.5 bg-primary text-on-primary rounded-xl text-label-md font-bold hover:bg-surface-tint active:scale-[0.98] transition-all shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] mr-1.5">login</span>
              Absen Kehadiran Saya
            </a>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const defaultDateStr = new Date().toLocaleDateString("en-CA");
  const dateString = resolvedSearchParams.date || defaultDateStr;

  // Check if the selected date is a school day
  const selectedDate = new Date(dateString);
  selectedDate.setHours(12, 0, 0, 0);
  const availability = await checkDateAvailability.execute(selectedDate);
  const holidayInfo = !availability.isSchoolDay
    ? {
        title: availability.event?.title ?? "Libur Mingguan",
        eventType: availability.event?.eventType ?? "HOLIDAY",
        description: availability.event?.description ?? null,
      }
    : null;

  const monitoringListRes = await getPiketMonitoringListAction(dateString);
  const data = monitoringListRes.success && monitoringListRes.data 
    ? monitoringListRes.data 
    : { needingPiket: [], allAssignments: [] };

  return (
    <DashboardLayout>
      <PiketMonitoringClient
        initialList={data.needingPiket}
        initialAllAssignments={data.allAssignments}
        currentUser={{
          id: sessionRes.data.user.id,
          email: sessionRes.data.user.email,
          role: sessionRes.data.user.role,
          teacher: sessionRes.data.teacher,
        }}
        currentDateString={dateString}
        holidayInfo={holidayInfo}
      />
    </DashboardLayout>
  );
}
