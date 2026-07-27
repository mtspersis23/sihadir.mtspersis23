"use client";

import React, { useState, useTransition, useRef } from "react";
import { StudentTable } from "./student-table";
import { StudentFormModal, StudentWithEnrollment, ClassSummary } from "./student-form-modal";
import { createStudentAction, updateStudentAction, deleteStudentAction, importStudentsAction, deleteStudentsAction } from "../actions/student.action";
import { CreateStudentInput, UpdateStudentInput } from "../schemas/student.schema";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

interface StudentManagementClientProps {
  initialStudents: StudentWithEnrollment[];
  classes: ClassSummary[];
  userRole?: string;
}

export function StudentManagementClient({ initialStudents, classes, userRole = "TEACHER" }: StudentManagementClientProps) {
  const router = useRouter();
  const [students, setStudents] = useState<StudentWithEnrollment[]>(initialStudents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentWithEnrollment | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Import states
  const [isImporting, setIsImporting] = useState(false);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const isAdminOrCurriculum = userRole === "ADMIN" || userRole === "CURRICULUM";

  const handleAddClick = () => {
    setSelectedStudent(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (student: StudentWithEnrollment) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    const res = await deleteStudentAction(id);
    if (res.success) {
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", text: "Data siswa berhasil dihapus" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data siswa" });
    }
  };

  const handleDeleteMany = async (ids: string[]) => {
    setMessage(null);
    const res = await deleteStudentsAction(ids);
    if (res.success) {
      setStudents((prev) => prev.filter((s) => !ids.includes(s.id)));
      setMessage({ type: "success", text: `${ids.length} data siswa berhasil dihapus secara massal` });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data siswa terpilih" });
    }
  };

  const handleFormSubmit = async (data: CreateStudentInput | UpdateStudentInput) => {
    setMessage(null);
    if (selectedStudent) {
      // Update
      const res = await updateStudentAction(data as UpdateStudentInput);
      if (res.success && res.data) {
        setStudents((prev) =>
          prev.map((s) => (s.id === selectedStudent.id ? (res.data as StudentWithEnrollment) : s))
        );
        setMessage({ type: "success", text: "Data siswa berhasil diperbarui" });
        return true;
      } else {
        throw new Error(res.error || "Gagal memperbarui data siswa");
      }
    } else {
      // Create
      const res = await createStudentAction(data as CreateStudentInput);
      if (res.success && res.data) {
        setStudents((prev) => [res.data as StudentWithEnrollment, ...prev]);
        setMessage({ type: "success", text: "Data siswa berhasil ditambahkan" });
        return true;
      } else {
        throw new Error(res.error || "Gagal menambahkan siswa baru");
      }
    }
  };

  // 1. Download Template CSV
  const handleDownloadTemplate = () => {
    const headers = [
      "Nama Lengkap",
      "NIS Lokal",
      "NISN",
      "NIK",
      "Tempat Lahir",
      "Tanggal Lahir (MM/DD/YY)",
      "Jenis Kelamin (L/P)",
      "No HP Siswa",
      "Nama Ayah",
      "Nama Ibu",
      "No HP Orangtua",
      "Nama Kelas"
    ];

    const sampleRows = [
      [
        "Ahmad Fauzi",
        "232407001",
        "0102030405",
        "3204123456780001",
        "Cirebon",
        "04/12/11",
        "L",
        "081234567890",
        "Sulaiman",
        "Fatimah",
        "089876543210",
        classes[0]?.name || "7A"
      ],
      [
        "Zahra Aulia",
        "232407002",
        "0102030406",
        "3204123456780002",
        "Bandung",
        "09/24/11",
        "P",
        "",
        "Herman",
        "Aisyah",
        "089876543211",
        classes[0]?.name || "7A"
      ]
    ];

    const csvContent = [
      headers.join(","),
      ...sampleRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Template_Import_Siswa.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Parse Excel/CSV Client Side
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(data), { type: "array" });
        
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
          throw new Error("File spreadsheet kosong atau tidak terbaca.");
        }

        // Force numeric cells that have formatted text (like large numbers NIS/NISN/NIK and phone numbers)
        // to be treated as strings, preventing JS float64 precision loss (rounding) and preserving leading zeroes.
        Object.keys(sheet).forEach((cellKey) => {
          const cell = sheet[cellKey];
          if (cell && cell.t === "n" && cell.w) {
            cell.t = "s";
            cell.v = cell.w;
          }
        });

        // Convert sheet to json array of objects using formatted text
        const json: any[] = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });
        
        if (json.length === 0) {
          throw new Error("Tidak ada data baris siswa yang terdeteksi.");
        }

        // Map keys to use case format case-insensitively
        const getVal = (obj: any, keys: string[]) => {
          for (const k of keys) {
            const foundKey = Object.keys(obj).find(ok => {
              const cleanedOk = ok.toLowerCase().replace(/[\s_()\-]/g, "");
              const cleanedK = k.toLowerCase().replace(/[\s_()\-]/g, "");
              return cleanedOk.includes(cleanedK) || cleanedK.includes(cleanedOk);
            });
            if (foundKey) return obj[foundKey];
          }
          return "";
        };

        const parsedList = json.map((item: any) => ({
          name: getVal(item, ["nama", "name"]),
          nis: getVal(item, ["nislokal", "nis", "nomorinduk", "lokal"]),
          nisn: getVal(item, ["nisn", "nasional"]),
          nik: getVal(item, ["nik", "kependudukan"]),
          birthPlace: getVal(item, ["tempatlahir", "tempat"]),
          birthDate: getVal(item, ["tanggallahir", "tanggal"]),
          gender: getVal(item, ["jeniskelamin", "gender", "lp"]),
          phone: getVal(item, ["nohp", "phone", "telepon", "hpsiswa"]),
          fatherName: getVal(item, ["ayah", "father", "namaayah"]),
          motherName: getVal(item, ["ibu", "mother", "namaibu"]),
          parentPhone: getVal(item, ["nohporangtua", "parentphone", "hportu"]),
          className: getVal(item, ["kelas", "class", "namakelas"]),
        }));

        // Basic verification
        if (parsedList.every(s => !s.name)) {
          throw new Error("Format kolom tidak sesuai. Pastikan ada kolom nama siswa.");
        }

        setImportPreview(parsedList);
        setIsImporting(true);
      } catch (err: any) {
        setImportError(err.message || "Gagal memproses file Excel/CSV.");
      }
    };

    reader.readAsArrayBuffer(file);
    // Reset file input value so same file can be re-uploaded
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExecuteImport = async () => {
    setImportError("");
    setLoading(true);

    try {
      const res = await importStudentsAction(importPreview);
      setLoading(false);
      if (res.success && res.data) {
        setMessage({
          type: "success",
          text: `Berhasil mengimpor ${res.data.length} siswa secara massal!`,
        });
        setIsImporting(false);
        setImportPreview([]);
        
        // Refresh router/state
        startTransition(() => {
          router.refresh();
          // We can reload the page to reload the server data
          window.location.reload();
        });
      } else {
        setImportError(res.error || "Gagal mengimpor data siswa.");
      }
    } catch (err: any) {
      setLoading(false);
      setImportError(err.message || "Terjadi kesalahan koneksi.");
    }
  };

  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface p-4 rounded-xl border border-outline-variant/60">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Siswa</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola data siswa, tingkat kelas, dan pendaftaran rombongan belajar.
          </p>
        </div>
        {isAdminOrCurriculum && (
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Import file input triggers */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv, .xlsx, .xls"
              className="hidden"
            />
            <button
              onClick={handleDownloadTemplate}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 border border-outline-variant hover:bg-surface-container rounded-lg text-body-sm font-bold text-on-surface transition-all cursor-pointer shadow-sm"
              title="Unduh template CSV untuk import massal"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Unduh Template
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-body-sm font-bold transition-all cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">publish</span>
              Import Excel/CSV
            </button>
            <button
              onClick={handleAddClick}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-primary rounded-lg text-body-sm font-bold text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Tambah Siswa
            </button>
          </div>
        )}
      </div>

      {/* Alert Message */}
      {message && (
        <div
          className={`p-4 rounded-xl border text-body-sm flex items-center gap-2 animate-fade-in ${
            message.type === "success"
              ? "bg-[#ECFDF5] border-[#D1FAE5] text-[#065F46]"
              : "bg-error-container border-error text-on-error-container"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {message.type === "success" ? "check_circle" : "error"}
          </span>
          <span>{message.text}</span>
        </div>
      )}

      {/* Table */}
      <StudentTable
        students={students}
        classes={classes}
        onEdit={handleEditClick}
        onDelete={handleDelete}
        onDeleteMany={handleDeleteMany}
        isAdminOrCurriculum={isAdminOrCurriculum}
      />

      {/* Form Modal */}
      {isModalOpen && (
        <StudentFormModal
          key={selectedStudent?.id || "new"}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleFormSubmit}
          initialData={selectedStudent}
          classes={classes}
        />
      )}

      {/* IMPORT PREVIEW MODAL */}
      {isImporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-3xl shadow-level-3 overflow-hidden flex flex-col my-8 animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-headline-sm font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">preview</span>
                  Pratinjau Data Import Siswa
                </h3>
                <p className="text-body-xs text-on-surface-variant font-medium mt-1">
                  Harap periksa kecocokan data berikut sebelum disimpan ke database.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsImporting(false);
                  setImportPreview([]);
                }}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[55vh] space-y-4">
              {importError && (
                <div className="p-3.5 bg-error-container text-on-error-container text-body-sm font-bold rounded-lg flex items-start gap-2">
                  <span className="material-symbols-outlined shrink-0 text-[20px]">error</span>
                  <span>{importError}</span>
                </div>
              )}

              <div className="overflow-x-auto border border-outline-variant/60 rounded-xl">
                <table className="w-full text-left border-collapse text-body-sm min-w-[700px]">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant font-bold text-xs uppercase tracking-wider border-b border-outline-variant">
                      <th className="py-2.5 px-4">Nama</th>
                      <th className="py-2.5 px-4">NIS Lokal</th>
                      <th className="py-2.5 px-4">NISN</th>
                      <th className="py-2.5 px-4">NIK</th>
                      <th className="py-2.5 px-4">L/P</th>
                      <th className="py-2.5 px-4">Kelas</th>
                      <th className="py-2.5 px-4">Ayah/Ibu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/45">
                    {importPreview.map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low/30 transition-colors">
                        <td className="py-2.5 px-4 font-semibold text-on-surface">{item.name}</td>
                        <td className="py-2.5 px-4 font-medium text-on-surface-variant">{item.nis}</td>
                        <td className="py-2.5 px-4 font-medium text-on-surface-variant">{item.nisn || "-"}</td>
                        <td className="py-2.5 px-4 font-medium text-on-surface-variant">{item.nik || "-"}</td>
                        <td className="py-2.5 px-4 font-bold">{item.gender}</td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs font-bold">
                            {item.className || "Tanpa Kelas"}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-on-surface-variant">
                          A: {item.fatherName || "-"} / I: {item.motherName || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-outline-variant/60 bg-surface-container-lowest flex justify-between items-center shrink-0">
              <span className="text-body-xs font-semibold text-on-surface-variant">
                Total: <strong className="text-primary">{importPreview.length} siswa</strong> terdeteksi
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsImporting(false);
                    setImportPreview([]);
                  }}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  onClick={handleExecuteImport}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-label-md font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">publish</span>
                      Import Sekarang
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
