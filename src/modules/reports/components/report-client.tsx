"use client";

import { useState, useEffect, useTransition } from "react";
import { getAttendanceReportAction } from "../actions/report.action";

interface ClassData {
  id: string;
  name: string;
  grade: number;
}

interface SubjectData {
  id: string;
  code: string;
  name: string;
}

interface ReportClientProps {
  classes: ClassData[];
  subjects: SubjectData[];
  currentUser: {
    id: string;
    role: string;
    teacher: {
      id: string;
      name: string;
      homeroomClass?: {
        id: string;
        name: string;
      } | null;
    } | null;
  };
}

export function ReportClient({ classes, subjects, currentUser }: ReportClientProps) {
  const isTeacher = currentUser.role === "TEACHER";
  const isHomeroom = !!currentUser.teacher?.homeroomClass;

  // Tabs for Wali Kelas: "MAPEL" (My Subjects) vs "HOMEROOM" (My Class perwalian)
  const [activeTab, setActiveTab] = useState<"MAPEL" | "HOMEROOM">(isHomeroom ? "HOMEROOM" : "MAPEL");

  // Filters State
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [startDate, setStartDate] = useState(thirtyDaysAgo.toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const [reportData, setReportData] = useState<{
    stats: { present: number; sick: number; excused: number; absent: number; total: number };
    trend: Array<{ date: string; present: number; sick: number; excused: number; absent: number }>;
    list: Array<{
      id: string;
      date: string;
      studentName: string;
      className: string;
      subjectName: string;
      teacherName: string;
      status: string;
      notes: string;
    }>;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Load report data based on filters
  const fetchReport = async () => {
    setIsLoading(true);

    const filter: any = {
      startDate,
      endDate,
    };

    if (isTeacher) {
      if (activeTab === "HOMEROOM" && currentUser.teacher?.homeroomClass) {
        filter.homeroomClassId = currentUser.teacher.homeroomClass.id;
        filter.subjectId = subjectId !== "" ? subjectId : null; // Can filter subject for their homeroom students
      } else {
        filter.teacherId = currentUser.teacher?.id;
        filter.classId = classId !== "" ? classId : null;
      }
    } else {
      // Admin / Curriculum has full access
      filter.classId = classId !== "" ? classId : null;
      filter.subjectId = subjectId !== "" ? subjectId : null;
    }

    const res = await getAttendanceReportAction(filter);
    setIsLoading(false);
    if (res.success && res.data) {
      setReportData(res.data);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate, classId, subjectId, activeTab]);

  const handleExportCSV = () => {
    if (!reportData || reportData.list.length === 0) {
      alert("Tidak ada data untuk diekspor.");
      return;
    }
    
    // Group by student for summary
    const summaryMap = new Map();
    reportData.list.forEach(row => {
      const key = `${row.studentName}_${row.className}`;
      if (!summaryMap.has(key)) {
        summaryMap.set(key, { name: row.studentName, class: row.className, present: 0, sick: 0, excused: 0, absent: 0 });
      }
      const data = summaryMap.get(key);
      if (row.status === "PRESENT" || row.status === "LATE") data.present++;
      else if (row.status === "SICK") data.sick++;
      else if (row.status === "EXCUSED") data.excused++;
      else if (row.status === "ABSENT") data.absent++;
    });

    const headers = ["Nama Siswa", "Kelas", "Hadir", "Sakit", "Izin", "Alpa", "Total Pertemuan"];
    const rows = Array.from(summaryMap.values()).map(data => {
      const total = data.present + data.sick + data.excused + data.absent;
      return [
        `"${data.name}"`,
        `"${data.class}"`,
        data.present,
        data.sick,
        data.excused,
        data.absent,
        total
      ];
    });
    
    // Sort by class then by name
    rows.sort((a, b) => {
      if (a[1] === b[1]) return a[0].localeCompare(b[0]);
      return a[1].localeCompare(b[1]);
    });
    
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Rekap_Absen_Summary_${startDate}_${endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md text-on-surface font-bold">Laporan Rekap Absensi</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Analisis kehadiran siswa madrasah secara rinci berdasarkan periode waktu.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-label-sm font-bold transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Unduh Excel (Summary)
          </button>
        </div>
      </div>

      {/* Tabs for Homeroom Teachers */}
      {isTeacher && isHomeroom && (
        <div className="flex border-b border-outline-variant bg-surface shrink-0">
          <button
            onClick={() => setActiveTab("HOMEROOM")}
            className={`px-6 py-3 text-label-md font-bold border-b-2 transition-all ${
              activeTab === "HOMEROOM"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Siswa Perwalian (Kelas {currentUser.teacher?.homeroomClass?.name})
          </button>
          <button
            onClick={() => setActiveTab("MAPEL")}
            className={`px-6 py-3 text-label-md font-bold border-b-2 transition-all ${
              activeTab === "MAPEL"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Mata Pelajaran yang Diampu
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-label-xs font-semibold text-on-surface-variant uppercase">Tanggal Mulai</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-1">
            <label className="text-label-xs font-semibold text-on-surface-variant uppercase">Tanggal Selesai</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Conditional Class filter */}
          {(!isTeacher || activeTab === "MAPEL") && (
            <div className="space-y-1">
              <label className="text-label-xs font-semibold text-on-surface-variant uppercase">Kelas</label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                <option value="">Semua Kelas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    Kelas {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Subject Filter (Hidden for normal Teacher My Subjects, only available for Admin or Wali Kelas viewing their class) */}
          {(!isTeacher || activeTab === "HOMEROOM") && (
            <div className="space-y-1">
              <label className="text-label-xs font-semibold text-on-surface-variant uppercase">Mata Pelajaran</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                <option value="">Semua Mapel</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      {reportData && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm text-on-surface-variant uppercase font-semibold">Total Hadir</p>
              <span className="material-symbols-outlined text-primary">check_circle</span>
            </div>
            <h3 className="text-headline-lg font-bold text-primary">{reportData.stats.present}</h3>
          </div>
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm text-on-surface-variant uppercase font-semibold">Total Sakit</p>
              <span className="material-symbols-outlined text-tertiary">medical_services</span>
            </div>
            <h3 className="text-headline-lg font-bold text-tertiary">{reportData.stats.sick}</h3>
          </div>
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm text-on-surface-variant uppercase font-semibold">Total Izin</p>
              <span className="material-symbols-outlined text-outline">assignment</span>
            </div>
            <h3 className="text-headline-lg font-bold text-outline">{reportData.stats.excused}</h3>
          </div>
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm text-on-surface-variant uppercase font-semibold">Total Alpa</p>
              <span className="material-symbols-outlined text-error">cancel</span>
            </div>
            <h3 className="text-headline-lg font-bold text-error">{reportData.stats.absent}</h3>
          </div>
        </div>
      )}

      {/* Main Table Listing */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-outline-variant bg-surface-container-lowest shrink-0">
          <h3 className="text-label-md font-bold text-on-surface">Data Rincian Kehadiran</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-4 px-6">Tanggal</th>
                <th className="py-4 px-6">Nama Siswa</th>
                <th className="py-4 px-6">Kelas</th>
                <th className="py-4 px-6">Mata Pelajaran</th>
                <th className="py-4 px-6">Guru Pengampu</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[24px] animate-spin inline-block">progress_activity</span>
                    <p className="mt-2 text-xs">Memuat laporan...</p>
                  </td>
                </tr>
              ) : reportData && reportData.list.length > 0 ? (
                reportData.list.map((rec) => (
                  <tr key={rec.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="py-3 px-6 text-on-surface font-semibold">{rec.date}</td>
                    <td className="py-3 px-6 font-bold">{rec.studentName}</td>
                    <td className="py-3 px-6 text-on-surface font-semibold">Kelas {rec.className}</td>
                    <td className="py-3 px-6 text-primary font-bold">{rec.subjectName}</td>
                    <td className="py-3 px-6 text-on-surface-variant">{rec.teacherName}</td>
                    <td className="py-3 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        rec.status === "PRESENT"
                          ? "bg-[#ECFDF5] text-[#047857]"
                          : rec.status === "LATE"
                          ? "bg-[#FEF3C7] text-[#D97706]"
                          : rec.status === "SICK"
                          ? "bg-secondary-container text-primary"
                          : rec.status === "EXCUSED"
                          ? "bg-surface-variant text-on-surface-variant border border-outline-variant"
                          : "bg-error-container text-on-error-container"
                      }`}>
                        {rec.status === "PRESENT" ? "Hadir" : rec.status === "LATE" ? "Terlambat" : rec.status === "SICK" ? "Sakit" : rec.status === "EXCUSED" ? "Izin" : "Alpa"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                    Tidak ada rekaman absensi dalam filter ini
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
