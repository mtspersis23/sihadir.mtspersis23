"use client";

import { useState, useTransition, useRef } from "react";
import { Subject } from "@prisma/client";
import { createSubjectAction, updateSubjectAction, deleteSubjectAction, importSubjectsAction, deleteSubjectsAction, restoreSubjectAction, getSubjectsAction, hardDeleteSubjectAction } from "../actions/subject.action";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

interface SubjectManagementClientProps {
  initialSubjects: Subject[];
}

export function SubjectManagementClient({ initialSubjects }: SubjectManagementClientProps) {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isNonKbm, setIsNonKbm] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const [isPending, startTransition] = useTransition();

  // Selected IDs for Bulk operations
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Tab & Archive states
  const [activeTab, setActiveTab] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");
  const [archivedSubjects, setArchivedSubjects] = useState<Subject[]>([]);
  const [loadingArchived, setLoadingArchived] = useState(false);

  const handleTabChange = async (tab: "ACTIVE" | "ARCHIVED") => {
    setActiveTab(tab);
    setMessage(null);
    setSelectedIds(new Set());
    if (tab === "ARCHIVED") {
      setLoadingArchived(true);
      const res = await getSubjectsAction(true);
      setLoadingArchived(false);
      if (res.success && res.data) {
        setArchivedSubjects(res.data as Subject[]);
      } else {
        setMessage({ type: "error", text: res.error || "Gagal memuat arsip mata pelajaran" });
      }
    }
  };

  const handleRestore = async (id: string) => {
    setMessage(null);
    const res = await restoreSubjectAction(id);
    if (res.success) {
      setArchivedSubjects((prev) => prev.filter((s) => s.id !== id));
      // Refresh active list by fetching or direct update
      const restoredSub = archivedSubjects.find((s) => s.id === id);
      if (restoredSub) {
        setSubjects((prev) => [restoredSub, ...prev]);
      }
      setMessage({ type: "success", text: "Mata pelajaran berhasil diaktifkan kembali" });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal memulihkan mata pelajaran" });
    }
  };

  const handleHardDelete = async (id: string, name: string) => {
    if (!confirm(`PERINGATAN KRITIS: Apakah Anda yakin ingin menghapus PERMANEN mata pelajaran "${name}"? Semua penugasan harian dan jadwal pelajaran ini akan dialihkan ke placeholder sistem terhapus.`)) return;
    setMessage(null);
    
    const res = await hardDeleteSubjectAction(id);
    if (res.success) {
      setArchivedSubjects((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", text: `Mata pelajaran "${name}" berhasil dihapus permanen dari sistem` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus permanen mata pelajaran" });
    }
  };

  // Import states
  const [isImporting, setIsImporting] = useState(false);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displaySubjects = activeTab === "ACTIVE" ? subjects : archivedSubjects;

  const filteredSubjects = displaySubjects.filter(
    (sub) =>
      sub.name.toLowerCase().includes(search.toLowerCase()) ||
      sub.code.toLowerCase().includes(search.toLowerCase())
  );

  function handleAddNew() {
    setEditingSubject(null);
    setCode("");
    setName("");
    setDescription("");
    setIsNonKbm(false);
    setError(null);
    setShowModal(true);
  }

  function handleEdit(sub: Subject) {
    setEditingSubject(sub);
    setCode(sub.code);
    setName(sub.name);
    setDescription(sub.description || "");
    setIsNonKbm(sub.isNonKbm || false);
    setError(null);
    setShowModal(true);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Apakah Anda yakin ingin menghapus mata pelajaran "${name}"?`)) return;
    setMessage(null);
    
    const res = await deleteSubjectAction(id);
    if (res.success) {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      // Remove from selection if deleted
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setMessage({ type: "success", text: `Mata pelajaran "${name}" berhasil dihapus` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data" });
    }
  }

  async function handleDeleteMany() {
    if (selectedIds.size === 0) return;
    if (!confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.size} mata pelajaran terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;

    setMessage(null);
    const idsArray = Array.from(selectedIds);
    const res = await deleteSubjectsAction(idsArray);
    if (res.success) {
      setSubjects((prev) => prev.filter((s) => !selectedIds.has(s.id)));
      setMessage({ type: "success", text: res.message || `${selectedIds.size} mata pelajaran berhasil dihapus` });
      setSelectedIds(new Set());
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data" });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const input = { code, name, description: description || null, isNonKbm };
    const res = editingSubject
      ? await updateSubjectAction(editingSubject.id, input)
      : await createSubjectAction(input);

    setIsLoading(false);

    if (res.success && res.data) {
      if (editingSubject) {
        setSubjects((prev) => prev.map((s) => (s.id === editingSubject.id ? (res.data as Subject) : s)));
        setMessage({ type: "success", text: "Mata pelajaran berhasil diperbarui" });
      } else {
        setSubjects((prev) => [res.data as Subject, ...prev]);
        setMessage({ type: "success", text: "Mata pelajaran berhasil ditambahkan" });
      }
      setShowModal(false);
      startTransition(() => router.refresh());
    } else {
      setError(res.error || "Terjadi kesalahan.");
    }
  }

  // 1. Download CSV Template for Subject
  const handleDownloadTemplate = () => {
    const headers = ["Kode Mapel", "Nama Mata Pelajaran"];
    const sampleRows = [
      ["MTK", "Matematika"],
      ["IND", "Bahasa Indonesia"],
      ["ING", "Bahasa Inggris"]
    ];

    const csvContent = [
      headers.join(","),
      ...sampleRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Template_Import_Mapel.csv");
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

        // Force numeric cells format
        Object.keys(sheet).forEach((cellKey) => {
          const cell = sheet[cellKey];
          if (cell && cell.t === "n" && cell.w) {
            cell.t = "s";
            cell.v = cell.w;
          }
        });

        const json: any[] = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });
        
        if (json.length === 0) {
          throw new Error("Tidak ada data baris mata pelajaran yang terdeteksi.");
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
          code: getVal(item, ["kodemapel", "kode", "code", "subjectcode"]),
          name: getVal(item, ["namamapel", "nama", "name", "subjectname", "matapelajaran"]),
        }));

        if (parsedList.every(s => !s.name)) {
          throw new Error("Format kolom tidak sesuai. Pastikan ada kolom nama mata pelajaran.");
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
    setIsLoading(true);

    try {
      const res = await importSubjectsAction(importPreview);
      setIsLoading(false);
      if (res.success && res.data) {
        setMessage({
          type: "success",
          text: `Berhasil mengimpor ${res.data.length} mata pelajaran secara massal!`,
        });
        setIsImporting(false);
        setImportPreview([]);
        
        startTransition(() => {
          router.refresh();
          window.location.reload();
        });
      } else {
        setImportError(res.error || "Gagal mengimpor data mata pelajaran.");
      }
    } catch (err: any) {
      setIsLoading(false);
      setImportError(err.message || "Terjadi kesalahan koneksi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface p-4 rounded-xl border border-outline-variant/60">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Mata Pelajaran</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola daftar mata pelajaran (Mapel) yang diajarkan di madrasah.
          </p>
        </div>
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
            onClick={handleAddNew}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-primary rounded-lg text-body-sm font-bold text-on-primary hover:bg-primary/90 transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Tambah Mapel
          </button>
        </div>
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
          Mapel Aktif
        </button>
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

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && activeTab === "ACTIVE" && (
        <div className="px-6 py-3.5 bg-error-container/10 border border-error-container/30 rounded-xl flex items-center justify-between gap-4 animate-fade-in shrink-0">
          <span className="text-body-sm font-bold text-error flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px]">check_box</span>
            {selectedIds.size} mata pelajaran terpilih
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedIds(new Set())}
              className="px-3.5 py-1.5 border border-outline-variant rounded-lg text-label-sm font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleDeleteMany}
              className="px-3.5 py-1.5 bg-error text-on-error hover:bg-red-700 rounded-lg text-label-sm font-bold transition-all cursor-pointer shadow-sm flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
              Hapus Terpilih
            </button>
          </div>
        </div>
      )}

      {activeTab === "ARCHIVED" && loadingArchived ? (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-12 text-center shadow-sm">
          <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-3"></span>
          <p className="text-body-sm text-on-surface-variant font-medium">Memuat data arsip mata pelajaran...</p>
        </div>
      ) : (
        /* Table & Toolbar Container */
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="p-4 border-b border-outline-variant flex gap-4 justify-between bg-surface-container-lowest shrink-0">
            <div className="relative w-full sm:w-72">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-[20px]">
                search
              </span>
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="Cari mata pelajaran..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                  {activeTab === "ACTIVE" && (
                    <th className="py-4 px-4 w-12 text-center">
                      <input
                        type="checkbox"
                        className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4.5 h-4.5 cursor-pointer accent-primary"
                        checked={
                          filteredSubjects.length > 0 &&
                          filteredSubjects.every((sub) => selectedIds.has(sub.id))
                        }
                        onChange={(e) => {
                          const checked = e.target.checked;
                          const newSelected = new Set(selectedIds);
                          filteredSubjects.forEach((sub) => {
                            if (checked) {
                              newSelected.add(sub.id);
                            } else {
                              newSelected.delete(sub.id);
                            }
                          });
                          setSelectedIds(newSelected);
                        }}
                      />
                    </th>
                  )}
                  <th className="py-4 px-6 w-32">Kode Mapel</th>
                  <th className="py-4 px-6">Nama Mata Pelajaran</th>
                  <th className="py-4 px-6 text-right w-32">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
                {filteredSubjects.length > 0 ? (
                  filteredSubjects.map((sub) => (
                    <tr key={sub.id} className="hover:bg-surface-container-low transition-colors group">
                      {activeTab === "ACTIVE" && (
                        <td className="py-3 px-4 text-center">
                          <input
                            type="checkbox"
                            className="rounded border-outline-variant text-primary focus:ring-primary/20 w-4.5 h-4.5 cursor-pointer accent-primary"
                            checked={selectedIds.has(sub.id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              const newSelected = new Set(selectedIds);
                              if (checked) {
                                newSelected.add(sub.id);
                              } else {
                                newSelected.delete(sub.id);
                              }
                              setSelectedIds(newSelected);
                            }}
                          />
                        </td>
                      )}
                      <td className="py-3.5 px-6 font-semibold text-primary">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs">
                          {sub.code}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-semibold">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <span>{sub.name}</span>
                            {sub.isNonKbm && (
                              <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-200">
                                🚫 Non-KBM
                              </span>
                            )}
                          </div>
                          {sub.description && (
                            <p className="text-[11px] text-on-surface-variant/70 font-normal">
                              {sub.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {activeTab === "ARCHIVED" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleRestore(sub.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-300 hover:border-emerald-600 text-emerald-700 hover:text-white rounded-lg transition-all cursor-pointer shadow-sm text-xs font-bold"
                                title="Pulihkan Mapel"
                              >
                                <span className="material-symbols-outlined text-[16px]">settings_backup_restore</span>
                                Pulihkan
                              </button>
                              <button
                                onClick={() => handleHardDelete(sub.id, sub.name)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-600 border border-rose-300 hover:border-rose-600 text-rose-700 hover:text-white rounded-lg transition-all cursor-pointer shadow-sm text-xs font-bold"
                                title="Hapus Permanen Mapel"
                              >
                                <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                                Hapus Permanen
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEdit(sub)}
                                className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                                title="Edit Mapel"
                              >
                                <span className="material-symbols-outlined text-[20px]">edit</span>
                              </button>
                              <button
                                onClick={() => handleDelete(sub.id, sub.name)}
                                className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Mapel"
                              >
                                <span className="material-symbols-outlined text-[20px]">delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={activeTab === "ACTIVE" ? 4 : 3} className="py-8 text-center text-on-surface-variant">
                      Tidak ada data mata pelajaran ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-outline-variant flex flex-col overflow-hidden animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">
                {editingSubject ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1">
              {error && (
                <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Kode Mapel <span className="text-error">*</span></label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all uppercase"
                  placeholder="e.g. MTK, IND, TIK"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Nama Mapel <span className="text-error">*</span></label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. Matematika, Bahasa Indonesia"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="isNonKbm"
                  className="w-4 h-4 text-primary bg-surface-container-lowest border-outline-variant rounded focus:ring-primary/20 cursor-pointer"
                  checked={isNonKbm}
                  onChange={(e) => setIsNonKbm(e.target.checked)}
                />
                <label htmlFor="isNonKbm" className="text-label-md font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded cursor-pointer select-none text-[11px] sm:text-xs">
                  🚫 Kegiatan Non-KBM (Tanpa Presensi Guru)
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Deskripsi (Opsional)</label>
                <textarea
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-h-[80px]"
                  placeholder="Keterangan opsional tentang kegiatan ini"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-body-sm font-semibold hover:bg-surface-container transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-primary text-on-primary rounded-lg text-body-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Menyimpan..." : editingSubject ? "Simpan Perubahan" : "Tambah Mapel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* IMPORT PREVIEW MODAL */}
      {isImporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-2xl shadow-level-3 overflow-hidden flex flex-col my-8 animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-headline-sm font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">preview</span>
                  Pratinjau Data Import Mapel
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
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant font-bold text-xs uppercase tracking-wider border-b border-outline-variant">
                      <th className="py-2.5 px-4 w-32">Kode Mapel</th>
                      <th className="py-2.5 px-4">Nama Mata Pelajaran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/45">
                    {importPreview.map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low/30 transition-colors">
                        <td className="py-2.5 px-4 font-bold text-primary">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary-container/20 text-primary text-xs uppercase">
                            {item.code}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-on-surface">{item.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-outline-variant/60 bg-surface-container-lowest flex justify-between items-center shrink-0">
              <span className="text-body-xs font-semibold text-on-surface-variant">
                Total: <strong className="text-primary">{importPreview.length} mapel</strong> terdeteksi
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsImporting(false);
                    setImportPreview([]);
                  }}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-label-md font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  disabled={isLoading}
                >
                  Batal
                </button>
                <button
                  onClick={handleExecuteImport}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-label-md font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? (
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
