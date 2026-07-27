import { DashboardLayout } from "../../../components/dashboard-layout";
import { DailyStudentAttendanceClient } from "@/src/modules/attendance/components/daily-student-attendance-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { checkPiketCheckedInAction } from "@/src/modules/attendance/actions/piket.action";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const checkDateAvailability = new CheckDateAvailabilityUseCase();

export default async function AbsenSiswaHarianPage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const { user } = sessionRes.data;
  const hasAccess =
    user.role === "ADMIN" ||
    user.role === "CURRICULUM" ||
    user.role === "STAFF";

  if (!hasAccess) {
    redirect("/dashboard");
  }

  // 1. Check if today is a school day (KBM active)
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const availability = await checkDateAvailability.execute(today);

  if (!availability.isSchoolDay) {
    const title = availability.event?.title ?? "Libur Mingguan";
    const description = availability.event?.description ?? null;
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto my-16 bg-surface-container-lowest border border-error/20 p-8 rounded-2xl shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-error-container/15 border border-error/20 flex items-center justify-center text-error mx-auto">
            <span className="material-symbols-outlined text-[36px]">event_busy</span>
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 text-label-xs font-bold rounded-full bg-error-container/20 text-error mb-1">KBM Libur</span>
            <h3 className="text-headline-sm font-bold text-on-surface">{title}</h3>
            {description && (
              <p className="text-body-sm text-on-surface-variant">{description}</p>
            )}
            <p className="text-body-xs text-on-surface-variant/70 pt-1">
              Tidak ada kegiatan KBM pada hari ini. Absensi siswa tidak dapat dilakukan.
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // 2. Check if piket user has registered their own attendance today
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
              Harap lakukan absensi mandiri terlebih dahulu di menu <strong>Absen Guru Harian</strong> untuk membuka akses halaman absensi siswa harian ini.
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

  const classesRes = await getClassesAction();
  const classes = classesRes.success && classesRes.data ? classesRes.data : [];

  const defaultDateStr = new Date().toLocaleDateString("en-CA");

  return (
    <DashboardLayout>
      <DailyStudentAttendanceClient
        classes={classes}
        initialDateString={defaultDateStr}
        currentUserRole={user.role}
      />
    </DashboardLayout>
  );
}
