"use client";

import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { importSchedulesAction } from "../actions/schedule.action";

interface ScheduleImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  classNameStr: string;
  scheduleSetId: string;
  onSuccess: () => void;
}

interface ParsedRow {
  hari: string;
  jamKe: string;
  kodeMapel: string;
  kodeGuru: string;
}

interface ValidationError {
  row: number;
  error: string;
}

export function ScheduleImportModal({
  isOpen,
  onClose,
  classId,
  classNameStr,
  scheduleSetId,
  onSuccess,
}: ScheduleImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [hasValidated, setHasValidated] = useState(false);

  if (!isOpen) return null;

  // Clean and map spreadsheet header titles
  const getVal = (obj: any, keys: string[]) => {
    for (const k of keys) {
      const foundKey = Object.keys(obj).find((ok) => {
        const cleanedOk = ok.toLowerCase().replace(/[\s_()\-]/g, "");
        const cleanedK = k.toLowerCase().replace(/[\s_()\-]/g, "");
        return cleanedOk.includes(cleanedK) || cleanedK.includes(cleanedOk);
      });
      if (foundKey) return String(obj[foundKey]).trim();
    }
    return "";
  };

  const handleDownloadTemplate = () => {
    const headers = ["Hari", "Jam Ke", "Kode Mapel", "Kode Guru"];
    const sampleRows = [
      ["SENIN", "1", "MTK", "NS"],
      ["SENIN", "2", "QH", "SF"],
      ["SELASA", "7-8", "IND", "AH"],
    ];

    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...sampleRows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Template_Jadwal_${classNameStr.replace(/\s+/g, "_")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;
    processFile(uploadedFile);
  };

  const processFile = (uploadedFile: File) => {
    setFile(uploadedFile);
    setImportMessage(null);
    setValidationErrors([]);
    setParsedRows([]);
    setHasValidated(false);
    setIsLoading(true);
 
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(buffer), { type: "array" });

        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
          throw new Error("File spreadsheet kosong atau tidak terbaca.");
        }

        // Force numeric formats
        Object.keys(sheet).forEach((cellKey) => {
          const cell = sheet[cellKey];
          if (cell && cell.t === "n" && cell.w) {
            cell.t = "s";
            cell.v = cell.w;
          }
        });

        const json: any[] = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });
        if (json.length === 0) {
          throw new Error("Tidak ada data baris jadwal yang terdeteksi.");
        }

        const mappedRows = json.map((item: any) => ({
          hari: getVal(item, ["hari", "day", "dayofweek"]),
          jamKe: getVal(item, ["jamke", "jam", "period", "periodnumber"]),
          kodeMapel: getVal(item, ["kodemapel", "kode", "subjectcode", "subject"]),
          kodeGuru: getVal(item, ["kodeguru", "guru", "teachercode", "teacher"]),
        }));

        const hasValidColumns = mappedRows.some(
          (row) => row.hari || row.jamKe || row.kodeMapel || row.kodeGuru
        );

        if (!hasValidColumns) {
          throw new Error("Kolom tidak sesuai. Harap pastikan file memiliki kolom: Hari, Jam Ke, Kode Mapel, Kode Guru.");
        }

        setParsedRows(mappedRows);

        // Run dry-run validation on server immediately
        const res = await importSchedulesAction({
          classId,
          scheduleSetId,
          items: mappedRows,
          replaceExisting,
          dryRun: true,
        });

        if (res.success && res.data) {
          setValidationErrors(res.data.errors || []);
          setHasValidated(true);
        } else {
          setImportMessage({ type: "error", text: res.error || "Gagal memvalidasi data jadwal." });
        }
      } catch (err: any) {
        setImportMessage({ type: "error", text: err.message || "Gagal memproses file Excel/CSV." });
      } finally {
        setIsLoading(false);
      }
    };

    reader.readAsArrayBuffer(uploadedFile);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExecuteImport = async () => {
    if (parsedRows.length === 0 || isLoading) return;
    setIsLoading(true);
    setImportMessage(null);

    try {
      const res = await importSchedulesAction({
        classId,
        scheduleSetId,
        items: parsedRows,
        replaceExisting,
        dryRun: false,
      });

      if (res.success && res.data && res.data.success) {
        setImportMessage({
          type: "success",
          text: `Berhasil mengimpor ${parsedRows.length} jadwal pelajaran untuk Kelas ${classNameStr}!`,
        });
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      } else {
        const errorText =
          res.data && res.data.errors && res.data.errors.length > 0
            ? `Terdapat bentrokan: ${res.data.errors[0].error}`
            : res.error || "Gagal mengimpor jadwal.";
        setImportMessage({ type: "error", text: errorText });
      }
    } catch (err: any) {
      setImportMessage({ type: "error", text: err.message || "Gagal menyimpan jadwal pelajaran." });
    } finally {
      setIsLoading(false);
    }
  };

  const getRowError = (index: number) => {
    const rowNum = index + 2;
    return validationErrors.find((err) => err.row === rowNum)?.error || null;
  };

  const hasErrors = validationErrors.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-surface w-full max-w-4xl rounded-2xl shadow-2xl border border-outline-variant flex flex-col max-h-[85vh] overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
          <div>
            <h2 className="text-title-md font-semibold text-on-surface">
              Import Jadwal Pelajaran - Kelas {classNameStr}
            </h2>
            <p className="text-body-xs text-on-surface-variant">
              Unggah berkas untuk mengisi jadwal pelajaran semester ini secara massal.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Info and Template Download */}
          <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-body-sm font-bold text-on-surface">Unduh Template Jadwal</p>
              <p className="text-body-xs text-on-surface-variant">
                Gunakan template standar agar format kolom sesuai dan proses import lancar.
              </p>
            </div>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 px-4 py-2 border border-primary text-primary hover:bg-primary/5 rounded-lg text-label-sm font-bold transition-all cursor-pointer shadow-sm w-fit"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Unduh Template (.csv)
            </button>
          </div>

          {/* Upload Drop Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-outline-variant hover:border-primary rounded-2xl p-8 text-center cursor-pointer hover:bg-surface-container-low/30 transition-all group flex flex-col items-center justify-center space-y-2"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv, .xlsx, .xls"
              className="hidden"
            />
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant group-hover:text-primary transition-colors">
              upload_file
            </span>
            <div className="text-body-sm text-on-surface font-semibold">
              {file ? file.name : "Pilih file Excel / CSV Jadwal"}
            </div>
            <p className="text-body-xs text-on-surface-variant/80">
              Drag & drop berkas di sini, atau klik untuk menelusuri file (.csv, .xlsx)
            </p>
          </div>

          {/* Alert Message */}
          {importMessage && (
            <div
              className={`p-4 rounded-xl border text-body-sm flex items-start gap-2 animate-fade-in ${
                importMessage.type === "success"
                  ? "bg-[#ECFDF5] border-[#D1FAE5] text-[#065F46]"
                  : "bg-error-container border-error text-on-error-container"
              }`}
            >
              <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">
                {importMessage.type === "success" ? "check_circle" : "error"}
              </span>
              <span>{importMessage.text}</span>
            </div>
          )}

          {/* Overwrite Toggle */}
          {parsedRows.length > 0 && (
            <label className="flex items-center gap-2.5 p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/60 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => {
                  setReplaceExisting(e.target.checked);
                  setHasValidated(false); // require re-validation
                }}
                className="w-4.5 h-4.5 rounded border-outline text-primary focus:ring-primary/20 accent-primary"
              />
              <div className="space-y-0.5">
                <span className="text-body-sm font-bold text-on-surface">
                  Replace Jadwal Lama Kelas Ini
                </span>
                <p className="text-body-xs text-on-surface-variant">
                  Centang untuk menghapus dan menimpa jadwal kelas {classNameStr} yang sudah ada di database.
                </p>
              </div>
            </label>
          )}

          {/* Loading Spinner during validation */}
          {isLoading && parsedRows.length === 0 && (
            <div className="py-12 text-center">
              <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-2"></span>
              <p className="text-body-sm text-on-surface-variant font-medium">Membaca berkas spreadsheet...</p>
            </div>
          )}

          {/* Preview Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-title-sm font-bold text-on-surface">Pratinjau Data Jadwal</h3>
                <span className="text-body-xs text-on-surface-variant">
                  Total: <b className="text-primary">{parsedRows.length} baris</b> terdeteksi
                </span>
              </div>

              {/* Status summary */}
              {hasValidated && (
                <div className="p-3 bg-surface-container-low border border-outline-variant rounded-xl text-body-xs flex gap-4">
                  <div>
                    Status:{" "}
                    {hasErrors ? (
                      <span className="text-error font-bold flex items-center gap-1 inline-flex">
                        <span className="material-symbols-outlined text-[16px]">cancel</span>
                        {validationErrors.length} Baris Bermasalah
                      </span>
                    ) : (
                      <span className="text-[#059669] font-bold flex items-center gap-1 inline-flex">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Semua Baris Valid
                      </span>
                    )}
                  </div>
                  {hasErrors && (
                    <p className="text-on-surface-variant">
                      *Silakan perbaiki baris berwarna merah di file Anda sebelum mengimport.
                    </p>
                  )}
                </div>
              )}

              <div className="border border-outline-variant rounded-xl overflow-hidden max-h-[300px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container-low text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">
                      <th className="py-2.5 px-4 w-12 text-center">No</th>
                      <th className="py-2.5 px-4 w-28">Hari</th>
                      <th className="py-2.5 px-4 w-20 text-center">Jam Ke</th>
                      <th className="py-2.5 px-4 w-32">Kode Mapel</th>
                      <th className="py-2.5 px-4 w-32">Kode Guru</th>
                      <th className="py-2.5 px-4">Status / Error</th>
                    </tr>
                  </thead>
                  <tbody className="text-body-sm text-on-surface divide-y divide-outline-variant/60">
                    {parsedRows.map((row, idx) => {
                      const err = getRowError(idx);
                      return (
                        <tr
                          key={idx}
                          className={`transition-colors ${
                            err
                              ? "bg-error-container/20 text-error hover:bg-error-container/30"
                              : "hover:bg-surface-container-low"
                          }`}
                        >
                          <td className="py-2.5 px-4 text-center font-bold">{idx + 2}</td>
                          <td className="py-2.5 px-4 font-semibold">{row.hari || "-"}</td>
                          <td className="py-2.5 px-4 text-center font-semibold">{row.jamKe || "-"}</td>
                          <td className="py-2.5 px-4 font-semibold">{row.kodeMapel || "-"}</td>
                          <td className="py-2.5 px-4 font-semibold">{row.kodeGuru || "-"}</td>
                          <td className="py-2.5 px-4 text-xs font-medium">
                            {err ? (
                              <span className="flex items-center gap-1 text-error">
                                <span className="material-symbols-outlined text-[16px]">warning</span>
                                {err}
                              </span>
                            ) : hasValidated ? (
                              <span className="flex items-center gap-1 text-[#059669]">
                                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                Valid & Siap Simpan
                              </span>
                            ) : (
                              <span className="text-on-surface-variant/60">Menunggu validasi...</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-outline-variant rounded-lg text-label-sm font-bold text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            Batal
          </button>

          {!hasValidated && parsedRows.length > 0 && (
            <button
              onClick={async () => {
                setIsLoading(true);
                const res = await importSchedulesAction({
                  classId,
                  scheduleSetId,
                  items: parsedRows,
                  replaceExisting,
                  dryRun: true,
                });
                setIsLoading(false);
                if (res.success && res.data) {
                  setValidationErrors(res.data.errors || []);
                  setHasValidated(true);
                } else {
                  setImportMessage({ type: "error", text: res.error || "Gagal memvalidasi data jadwal." });
                }
              }}
              disabled={isLoading}
              className="px-4 py-2 bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container rounded-lg text-label-sm font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              {isLoading && (
                <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-1"></span>
              )}
              Mulai Validasi
            </button>
          )}

          {hasValidated && (
            <button
              onClick={handleExecuteImport}
              disabled={isLoading || hasErrors || parsedRows.length === 0}
              className={`px-4 py-2 rounded-lg text-label-sm font-bold transition-all flex items-center gap-1 cursor-pointer ${
                hasErrors || parsedRows.length === 0
                  ? "bg-outline/20 text-on-surface/40 cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              }`}
            >
              {isLoading && (
                <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-1"></span>
              )}
              <span className="material-symbols-outlined text-[18px]">publish</span>
              Import Sekarang
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
