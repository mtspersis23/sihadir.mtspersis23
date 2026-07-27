"use client";

import React, { useState, useRef, useTransition } from "react";
import { TeacherTable } from "./teacher-table";
import { TeacherFormModal, TeacherWithUser } from "./teacher-form-modal";
import { createTeacherAction, updateTeacherAction, deleteTeacherAction, importTeachersAction, restoreTeacherAction, getTeachersAction, hardDeleteTeacherAction } from "../actions/teacher.action";
import { CreateTeacherInput, UpdateTeacherInput } from "../schemas/teacher.schema";
import * as XLSX from "xlsx";

interface TeacherManagementClientProps {
  initialTeachers: TeacherWithUser[];
  userRole?: string;
}

export function TeacherManagementClient({ initialTeachers, userRole = "TEACHER" }: TeacherManagementClientProps) {
  const isReadOnly = userRole === "TEACHER";
  const [teachers, setTeachers] = useState<TeacherWithUser[]>(initialTeachers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherWithUser | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Import states
  const [isImporting, setIsImporting] = useState(false);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importError, setImportError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  // Tab & Archive states
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");
  const [archivedTeachers, setArchivedTeachers] = useState<TeacherWithUser[]>([]);
  const [loadingArchived, setLoadingArchived] = useState(false);

  const handleTabChange = async (tab: "ACTIVE" | "ARCHIVED") => {
    setActiveTab(tab);
    setMessage(null);
    if (tab === "ARCHIVED") {
      setLoadingArchived(true);
      const res = await getTeachersAction(true);
      setLoadingArchived(false);
      if (res.success && res.data) {
        setArchivedTeachers(res.data as TeacherWithUser[]);
      } else {
        setMessage({ type: "error", text: res.error || "Gagal memuat arsip guru" });
      }
    }
  };

  const handleRestore = async (id: string) => {
    setMessage(null);
    const res = await restoreTeacherAction(id);
    if (res.success) {
      setArchivedTeachers((prev) => prev.filter((t) => t.id !== id));
      if (res.data) {
        setTeachers((prev) => [res.data as TeacherWithUser, ...prev]);
      }
      setMessage({ type: "success", text: "Data guru berhasil diaktifkan kembali" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal mengaktifkan kembali data guru" });
    }
  };

  const handleAddClick = () => {
    setSelectedTeacher(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (teacher: TeacherWithUser) => {
    setSelectedTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    const res = await deleteTeacherAction(id);
    if (res.success) {
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      setMessage({ type: "success", text: "Data guru berhasil dinonaktifkan (diarsipkan)" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data guru" });
    }
  };

  const handleHardDelete = async (id: string) => {
    setMessage(null);
    const res = await hardDeleteTeacherAction(id);
    if (res.success) {
      setArchivedTeachers((prev) => prev.filter((t) => t.id !== id));
      setMessage({ type: "success", text: "Data guru berhasil dihapus permanen dari sistem" });
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus permanen data guru" });
    }
  };

  const handleFormSubmit = async (data: CreateTeacherInput | UpdateTeacherInput) => {
    setMessage(null);
    if (selectedTeacher) {
      // Update
      const res = await updateTeacherAction(data as UpdateTeacherInput);
      if (res.success && res.data) {
        setTeachers((prev) =>
          prev.map((t) => (t.id === selectedTeacher.id ? (res.data as TeacherWithUser) : t))
        );
        setMessage({ type: "success", text: "Data guru berhasil diperbarui" });
        return true;
      } else {
        throw new Error(res.error || "Gagal memperbarui data guru");
      }
    } else {
      // Create
      const res = await createTeacherAction(data as CreateTeacherInput);
      if (res.success && res.data) {
        setTeachers((prev) => [res.data as TeacherWithUser, ...prev]);
        setMessage({ type: "success", text: "Data guru berhasil ditambahkan" });
        return true;
      } else {
        throw new Error(res.error || "Gagal menambahkan guru baru");
      }
    }
  };

  // 1. Download CSV Template for Teacher
  const handleDownloadTemplate = () => {
    const headers = [
      "Kode Guru",
      "NIP",
      "Nama Guru",
      "Jenis Kelamin (L/P)",
      "No HP",
      "Email Login (Opsional)",
      "Password Login (Opsional)"
    ];

    const sampleRows = [
      ["AH", "198005122005011002", "Ahmad Fauzi, S.Pd", "L", "081234567890", "ahmad@school.com", "ahmad123"],
      ["SF", "", "Siti Fatimah, S.Pd.I", "P", "085678901234", "", ""]
    ];

    const csvContent = [
      headers.join(","),
      ...sampleRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Template_Import_Guru.csv");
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

        // Force cell formatting to string to preserve leading zeros
        Object.keys(sheet).forEach((cellKey) => {
          const cell = sheet[cellKey];
          if (cell && cell.t === "n" && cell.w) {
            cell.t = "s";
            cell.v = cell.w;
          }
        });

        const json: any[] = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });
        
        if (json.length === 0) {
          throw new Error("Tidak ada data baris guru yang terdeteksi.");
        }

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
          code: getVal(item, ["kodeguru", "kode", "initial", "inisial", "kodemapel", "inisialguru"]),
          nip: getVal(item, ["nip", "nomorindukpegawai", "nik"]),
          name: getVal(item, ["namaguru", "nama", "name", "namalengkap"]),
          gender: getVal(item, ["jeniskelamin", "gender", "lp", "jk"]),
          phone: getVal(item, ["nohp", "phone", "telepon", "hpguru", "whatsapp", "no.hp", "no.whatsapp"]),
          email: getVal(item, ["email", "emaillogin", "useremail"]),
          password: getVal(item, ["password", "passwordlogin"]),
        }));

        if (parsedList.every(t => !t.name)) {
          throw new Error("Format kolom tidak sesuai. Pastikan ada kolom nama guru.");
        }

        setImportPreview(parsedList);
        setIsImporting(true);
      } catch (err: any) {
        setImportError(err.message || "Gagal memproses file Excel/CSV.");
      }
    };

    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 3. Execute Server Action
  const handleExecuteImport = async () => {
    setImportError("");
    setLoading(true);

    try {
      const res = await importTeachersAction(importPreview);
      setLoading(false);
      if (res.success && res.data) {
        setMessage({
          type: "success",
          text: `Berhasil mengimpor ${res.data.length} guru secara massal!`,
        });
        setIsImporting(false);
        setImportPreview([]);
        
        startTransition(() => {
          window.location.reload();
        });
      } else {
        setImportError(res.error || "Gagal mengimpor data guru.");
      }
    } catch (err: any) {
      setLoading(false);
      setImportError(err.message || "Terjadi kesalahan koneksi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface p-4 rounded-xl border border-outline-variant/60">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Guru</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola direktori data guru aktif dan akun login sistem.
          </p>
        </div>
        {!isReadOnly && (
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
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
              Tambah Guru
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-outline-variant/60 pb-px">
        <button
          onClick={() => handleTabChange("ACTIVE")}
          className={`px-4 py-2 text-label-md font-bold transition-all relative cursor-pointer ${
            activeTab === "ACTIVE"
              ? "text-primary border-b-2 border-primary"
              : "text-on-surface-variant/80 hover:text-on-surface"
          }`}
        >
          Guru Aktif
        </button>
        {!isReadOnly && (
          <button
            onClick={() => handleTabChange("ARCHIVED")}
            className={`px-4 py-2 text-label-md font-bold transition-all relative cursor-pointer ${
              activeTab === "ARCHIVED"
                ? "text-primary border-b-2 border-primary"
                : "text-on-surface-variant/80 hover:text-on-surface"
            }`}
          >
            Arsip / Terhapus
          </button>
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
      {activeTab === "ARCHIVED" && loadingArchived ? (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-12 text-center shadow-sm">
          <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-3"></span>
          <p className="text-body-sm text-on-surface-variant font-medium">Memuat data arsip guru...</p>
        </div>
      ) : (
        <TeacherTable
          teachers={activeTab === "ACTIVE" ? teachers : archivedTeachers}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          onHardDelete={handleHardDelete}
          isArchivedMode={activeTab === "ARCHIVED"}
          onRestore={handleRestore}
          isReadOnly={isReadOnly}
        />
      )}

      {/* Form Modal (conditional render with key guarantees state resets when teacher selection changes) */}
      {isModalOpen && (
        <TeacherFormModal
          key={selectedTeacher?.id || "new"}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleFormSubmit}
          initialData={selectedTeacher}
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
                  Pratinjau Data Import Guru
                </h3>
                <p className="text-body-xs text-on-surface-variant font-medium mt-1">
                  Harap periksa data guru berikut sebelum disimpan ke database.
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
                      <th className="py-2.5 px-4">Nama Guru</th>
                      <th className="py-2.5 px-4">Kode Guru</th>
                      <th className="py-2.5 px-4">NIP</th>
                      <th className="py-2.5 px-4">L/P</th>
                      <th className="py-2.5 px-4">No HP</th>
                      <th className="py-2.5 px-4">Email Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/45">
                    {importPreview.map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low/30 transition-colors">
                        <td className="py-2.5 px-4 font-semibold text-on-surface">{item.name}</td>
                        <td className="py-2.5 px-4 font-bold text-primary">{item.code || "-"}</td>
                        <td className="py-2.5 px-4 font-medium text-on-surface-variant">{item.nip || "-"}</td>
                        <td className="py-2.5 px-4 font-medium text-on-surface-variant">{item.gender}</td>
                        <td className="py-2.5 px-4 text-on-surface">{item.phone}</td>
                        <td className="py-2.5 px-4 text-xs text-on-surface-variant">{item.email || "Tanpa Akun"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-outline-variant/60 bg-surface-container-lowest flex justify-between items-center shrink-0">
              <span className="text-body-xs font-semibold text-on-surface-variant">
                Total: <strong className="text-primary">{importPreview.length} guru</strong> terdeteksi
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
