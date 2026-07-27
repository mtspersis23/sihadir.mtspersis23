import { DashboardLayout } from "../components/dashboard-layout";
import { getDashboardStatsAction } from "@/src/modules/dashboard/actions/dashboard.action";
import Link from "next/link";

export default async function DashboardPage() {
  const statsRes = await getDashboardStatsAction();
  const stats = statsRes.success && statsRes.data ? statsRes.data : {
    totalStudents: 0,
    totalTeachers: 0,
    totalStaff: 0,
    totalClasses: 0,
    studentAttendanceRate: 0,
    teacherAttendanceRate: 0,
    recentAttendances: [],
    todaySchedules: [],
  };

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });

  const getInitials = (name: string) => {
    const words = name.replace(/[^a-zA-Z\s]/g, "").split(" ");
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return words[0] ? words[0][0].toUpperCase() : "S";
  };

  // Extract unique classes and sort them sequentially from grade 7 to 9 (supporting Roman Numerals VII, VIII, IX)
  const getGradeNumber = (str: string): number => {
    const upper = str.toUpperCase();
    if (upper.includes("IX")) return 9;
    if (upper.includes("VIII")) return 8;
    if (upper.includes("VII")) return 7;
    return parseInt(str.match(/\d+/)?.[0] || "0", 10);
  };

  const classNames = Array.from(new Set(stats.todaySchedules.map((s) => s.className)))
    .sort((a, b) => {
      const aNum = getGradeNumber(a);
      const bNum = getGradeNumber(b);
      if (aNum !== bNum) {
        return aNum - bNum;
      }
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });

  // Extract unique periods (defined by periodNumber and time range)
  const periodsMap = new Map<number, { periodNumber: number; time: string }>();
  stats.todaySchedules.forEach((s) => {
    if (!periodsMap.has(s.periodNumber)) {
      periodsMap.set(s.periodNumber, {
        periodNumber: s.periodNumber,
        time: s.time,
      });
    }
  });
  const sortedPeriods = Array.from(periodsMap.values())
    .sort((a, b) => a.periodNumber - b.periodNumber);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-headline-lg font-headline-lg text-on-surface font-semibold">Ringkasan</h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant">Selamat datang di Sistem Informasi Administrasi Asatidz (SI AA).</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Link
              href="/attendance"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-2.5 rounded-lg text-label-md font-label-md hover:bg-primary/95 transition-colors shadow-sm cursor-pointer font-bold"
            >
              <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
              Mulai Absensi
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Stat Card 1 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Total Siswa</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">group</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.totalStudents}</h3>
          </div>
          {/* Stat Card 2 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Total Guru</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">person_book</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.totalTeachers}</h3>
          </div>
          {/* Stat Card 3 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Total Staf</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">badge</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.totalStaff}</h3>
          </div>
          {/* Stat Card 4 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Total Kelas</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">school</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.totalClasses}</h3>
          </div>
          {/* Stat Card 5 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200 col-span-2 md:col-span-1 lg:col-span-1">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Absen Siswa Hari Ini</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.studentAttendanceRate}%</h3>
            </div>
          </div>
          {/* Stat Card 6 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:-translate-y-0.5 transition-transform duration-200 col-span-2 md:col-span-1 lg:col-span-1">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">Absen Guru Hari Ini</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">person_check</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-headline-xl font-headline-xl text-primary font-bold">{stats.teacherAttendanceRate}%</h3>
            </div>
          </div>
        </div>

        {/* Bento Grid Layout for Complex Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Area (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Matriks Jadwal Pelajaran Hari Ini */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-4 bg-surface-container-lowest">
                <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">
                  Matriks Jadwal Pelajaran Hari Ini
                </h3>
                <span className="text-label-sm font-label-sm text-on-surface-variant bg-surface-container-high px-2 py-1 rounded font-medium">
                  {todayStr}
                </span>
              </div>

              {stats.todaySchedules.length > 0 ? (
                <div className="overflow-x-auto border border-outline-variant/60 rounded-xl">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline-variant">
                        <th className="py-3.5 px-4 text-label-sm font-bold text-on-surface-variant uppercase w-32 border-r border-outline-variant/40">
                          JP / Waktu
                        </th>
                        {classNames.map((className) => (
                          <th key={className} className="py-3 px-4 text-label-sm font-bold text-on-surface-variant uppercase text-center border-r border-outline-variant/40 last:border-r-0">
                            Kelas {className}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/40 text-body-sm font-body-sm text-on-surface">
                      {sortedPeriods.map((p) => (
                        <tr key={p.periodNumber} className="hover:bg-surface-bright transition-colors">
                          <td className="py-3 px-4 font-semibold border-r border-outline-variant/40 bg-surface-container-low/40">
                            <div className="flex flex-col">
                              <span className="text-primary font-bold">JP {p.periodNumber}</span>
                              <span className="text-[10px] text-on-surface-variant/80 font-medium mt-0.5">{p.time}</span>
                            </div>
                          </td>
                          {classNames.map((className) => {
                            const sched = stats.todaySchedules.find(
                              (s) => s.periodNumber === p.periodNumber && s.className === className
                            );
                            return (
                              <td key={className} className="py-2.5 px-4 text-center border-r border-outline-variant/40 last:border-r-0 align-middle">
                                {sched ? (
                                  <div className="flex flex-col items-center justify-center p-1.5 rounded bg-primary/5 border border-primary/10">
                                    <span className="font-bold text-primary text-xs leading-tight">{sched.subjectName}</span>
                                    <span className="text-[10px] text-on-surface-variant font-medium mt-0.5 leading-tight text-center">
                                      {sched.teacherName}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-outline/40 font-semibold">-</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 border border-dashed border-outline-variant/60 rounded-xl text-center text-on-surface-variant text-body-sm bg-surface-container-low/20">
                  <span className="material-symbols-outlined text-[32px] text-outline mb-2">calendar_today</span>
                  <p>Tidak ada jadwal pelajaran mengajar KBM aktif hari ini</p>
                </div>
              )}
            </div>

            {/* Recent Student Attendance Table */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
              <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest">
                <h3 className="text-headline-md font-headline-md text-on-surface font-semibold">Aktivitas Absen Siswa Terbaru</h3>
                <Link href="/reports" className="text-primary text-label-md font-label-md hover:underline font-bold">Lihat Semua</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant text-[12px] font-[600] uppercase tracking-wider border-b border-outline-variant">
                      <th className="px-6 py-3 font-label-sm text-label-sm">Nama Siswa</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Kelas</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Waktu</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-body-sm font-body-sm divide-y divide-outline-variant/50">
                    {stats.recentAttendances.length > 0 ? (
                      stats.recentAttendances.map((att) => (
                        <tr key={att.id} className="hover:bg-surface-bright transition-colors">
                          <td className="px-6 py-4 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">
                              {getInitials(att.studentName)}
                            </div>
                            <span className="font-semibold text-on-surface">{att.studentName}</span>
                          </td>
                          <td className="px-6 py-4 text-on-surface font-medium">Kelas {att.className}</td>
                          <td className="px-6 py-4 text-on-surface-variant">{att.time}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              att.status === "PRESENT" || att.status === "LATE"
                                ? "bg-primary-container/20 text-primary-container"
                                : "bg-error-container text-on-error-container"
                            }`}>
                              {att.status === "PRESENT" ? "Hadir" : att.status === "LATE" ? "Terlambat" : att.status === "SICK" ? "Sakit" : att.status === "EXCUSED" ? "Izin" : "Alpa"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                          Belum ada aktivitas absensi siswa hari ini
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side Column (Spans 1 column) */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
              <h3 className="text-headline-md font-headline-md text-on-surface font-semibold mb-4">Aksi Cepat</h3>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/students"
                  className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group cursor-pointer text-on-surface font-semibold text-center"
                >
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">person_add</span>
                  <span className="text-label-sm font-label-sm">Tambah Siswa</span>
                </Link>
                <Link
                  href="/attendance"
                  className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group cursor-pointer text-on-surface font-semibold text-center"
                >
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">how_to_reg</span>
                  <span className="text-label-sm font-label-sm">Absen Mengajar</span>
                </Link>
                <Link
                  href="/reports"
                  className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group col-span-2 cursor-pointer text-on-surface font-semibold text-center"
                >
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">summarize</span>
                  <span className="text-label-sm font-label-sm">Rekap Laporan Harian</span>
                </Link>
              </div>
            </div>

            {/* Weekly Student Attendance Trend */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm h-80 flex flex-col">
              <h3 className="text-headline-md font-headline-md text-on-surface font-semibold mb-4">Tren Absensi Siswa</h3>
              <div className="flex-1 bg-surface-container-low rounded-lg border border-outline-variant border-dashed flex items-center justify-center">
                <span className="text-on-surface-variant font-body-sm text-body-sm text-center px-4">
                  Grafik absensi mingguan akan tampil setelah data terkumpul
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
