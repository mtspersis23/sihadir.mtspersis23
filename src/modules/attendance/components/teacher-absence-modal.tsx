"use client";

import React, { useState } from "react";
import { submitTeacherAbsenceAction } from "../actions/piket.action";

interface TeacherAbsenceModalProps {
  dailyAssignmentId: string;
  className: string;
  subjectName: string;
  periodName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function TeacherAbsenceModal({
  dailyAssignmentId,
  className,
  subjectName,
  periodName,
  isOpen,
  onClose,
  onSuccess,
}: TeacherAbsenceModalProps) {
  const [reason, setReason] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [notesForPiket, setNotesForPiket] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  
  // Simulation upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSimulatedUpload = () => {
    setIsUploading(true);
    setUploadError("");
    setUploadSuccess(false);

    // Simulate 1.5 seconds loading for file upload
    setTimeout(() => {
      try {
        const mockUrl = `https://storage.sihadir.com/uploads/tugas_${className.replace(/\s+/g, "")}_${subjectName.toLowerCase()}_${Date.now()}.pdf`;
        setAttachmentUrl(mockUrl);
        setUploadSuccess(true);
        setIsUploading(false);
      } catch (err) {
        setUploadError("Gagal mengunggah file.");
        setIsUploading(false);
      }
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await submitTeacherAbsenceAction({
        dailyAssignmentId,
        reason,
        title,
        description,
        notesForPiket,
        attachmentUrl,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "Gagal mengirimkan pengajuan izin.");
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-outline-variant/60 flex items-center justify-between">
          <div>
            <h3 className="text-title-large font-bold text-on-surface">Ajukan Izin & Kirim Tugas</h3>
            <p className="text-body-sm text-on-surface-variant mt-0.5">
              Kelas {className} — {subjectName} ({periodName})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:bg-surface-container rounded-full w-8 h-8 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-body-sm rounded-lg flex items-center gap-2 font-medium">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* Alasan Izin */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Alasan Berhalangan Hadir <span className="text-error">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Sakit Flu, Sedang Takziah, dll."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface"
            />
          </div>

          {/* Judul Tugas */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Judul Tugas Belajar Siswa <span className="text-error">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Latihan Bab 3 Persamaan Kuadrat"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface"
            />
          </div>

          {/* Deskripsi Tugas */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Deskripsi / Langkah Instruksi Tugas <span className="text-error">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Jelaskan secara detail apa yang harus dikerjakan siswa di kelas (e.g. kerjakan LKS halaman 40 nomor 1-10 di buku tulis)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface resize-none"
            />
          </div>

          {/* Catatan untuk Piket */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Catatan Khusus untuk Guru Piket (Opsional)
            </label>
            <input
              type="text"
              placeholder="e.g. Mohon bagikan kertas HVS di atas meja guru"
              value={notesForPiket}
              onChange={(e) => setNotesForPiket(e.target.value)}
              className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-on-surface"
            />
          </div>

          {/* Upload File Simulasi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
              Lampiran Dokumen Soal/Tugas (Opsional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                placeholder="Belum ada file terlampir"
                value={attachmentUrl}
                className="flex-1 bg-surface-container text-body-sm border border-outline-variant rounded-lg px-3 py-2 text-on-surface-variant font-mono text-[11px]"
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={handleSimulatedUpload}
                className="px-4 py-2 bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-label-sm font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isUploading ? (
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-secondary-container border-t-transparent rounded-full"></span>
                ) : (
                  "Unggah PDF"
                )}
              </button>
            </div>
            {uploadSuccess && (
              <span className="text-[11px] font-bold text-primary flex items-center gap-1 mt-0.5">
                ✔️ File berhasil diunggah dan disimpan ke server.
              </span>
            )}
            {uploadError && (
              <span className="text-[11px] font-bold text-error mt-0.5">❌ {uploadError}</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/60">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-outline-variant text-on-surface font-bold text-label-sm rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-primary text-on-primary font-bold text-label-sm rounded-lg hover:bg-surface-tint transition-all cursor-pointer flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full"></span>
                  Mengirim...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  Kirim Pengajuan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
