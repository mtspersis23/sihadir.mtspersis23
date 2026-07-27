"use client";

import { useState, useTransition } from "react";
import { ExamRoom } from "@prisma/client";
import { useRouter } from "next/navigation";
// Let's import the specific actions we created:
import { createExamRoomAction } from "../actions/create-exam-room.action";
import { updateExamRoomAction } from "../actions/update-exam-room.action";
import { deleteExamRoomAction } from "../actions/delete-exam-room.action";

interface ExamRoomsClientProps {
  initialRooms: ExamRoom[];
  isReadOnly?: boolean;
}

export function ExamRoomsClient({ initialRooms, isReadOnly = false }: ExamRoomsClientProps) {
  const router = useRouter();
  const [rooms, setRooms] = useState<ExamRoom[]>(initialRooms);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<ExamRoom | null>(null);
  
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState<string>("");
  const [description, setDescription] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const [isPending, startTransition] = useTransition();

  const filteredRooms = rooms.filter(
    (room) =>
      room.name.toLowerCase().includes(search.toLowerCase()) ||
      (room.description && room.description.toLowerCase().includes(search.toLowerCase()))
  );

  function handleAddNew() {
    setEditingRoom(null);
    setName("");
    setCapacity("");
    setDescription("");
    setError(null);
    setShowModal(true);
  }

  function handleEdit(room: ExamRoom) {
    setEditingRoom(room);
    setName(room.name);
    setCapacity(room.capacity !== null && room.capacity !== undefined ? String(room.capacity) : "");
    setDescription(room.description || "");
    setError(null);
    setShowModal(true);
  }

  async function handleDelete(id: string, roomName: string) {
    if (!confirm(`Apakah Anda yakin ingin menghapus ruang ujian "${roomName}"?`)) return;
    setMessage(null);
    
    const res = await deleteExamRoomAction(id);
    if (res.success) {
      setRooms((prev) => prev.filter((r) => r.id !== id));
      setMessage({ type: "success", text: `Ruang ujian "${roomName}" berhasil dihapus` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data" });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const input = {
      name,
      capacity: capacity ? parseInt(capacity, 10) : null,
      description: description || null,
    };

    const res = editingRoom
      ? await updateExamRoomAction(editingRoom.id, input)
      : await createExamRoomAction(input);

    setIsLoading(false);

    if (res.success && res.data) {
      if (editingRoom) {
        setRooms((prev) => prev.map((r) => (r.id === editingRoom.id ? (res.data as ExamRoom) : r)));
        setMessage({ type: "success", text: "Ruang ujian berhasil diperbarui" });
      } else {
        setRooms((prev) => [res.data as ExamRoom, ...prev]);
        setMessage({ type: "success", text: "Ruang ujian berhasil ditambahkan" });
      }
      setShowModal(false);
      startTransition(() => router.refresh());
    } else {
      setError(res.error || "Terjadi kesalahan.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-[20px]">
            search
          </span>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Cari ruang ujian..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {!isReadOnly && (
          <button
            onClick={handleAddNew}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-primary rounded-lg text-body-sm font-bold text-on-primary hover:bg-primary/90 transition-colors shadow-sm cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Tambah Ruang Ujian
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
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-4 px-6">Nama Ruang</th>
                <th className="py-4 px-6 w-40">Kapasitas (Siswa)</th>
                <th className="py-4 px-6">Deskripsi / Lokasi</th>
                {!isReadOnly && <th className="py-4 px-6 text-right w-32">Aksi</th>}
              </tr>
            </thead>
            <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="py-3.5 px-6 font-semibold text-primary">
                      {room.name}
                    </td>
                    <td className="py-3.5 px-6">
                      {room.capacity ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container/20 text-secondary text-xs font-semibold">
                          {room.capacity} Siswa
                        </span>
                      ) : (
                        <span className="text-on-surface-variant/50">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-on-surface-variant">
                      {room.description || <span className="text-on-surface-variant/40 italic">Tidak ada deskripsi</span>}
                    </td>
                    {!isReadOnly && (
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(room)}
                            className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                            title="Edit Ruang"
                          >
                            <span className="material-symbols-outlined text-[20px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(room.id, room.name)}
                            className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Ruang"
                          >
                            <span className="material-symbols-outlined text-[20px]">delete</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isReadOnly ? 3 : 4} className="py-8 text-center text-on-surface-variant">
                    Tidak ada data ruang ujian ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-outline-variant flex flex-col overflow-hidden animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">
                {editingRoom ? "Edit Ruang Ujian" : "Tambah Ruang Ujian"}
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
                <label className="text-label-md font-medium text-on-surface-variant">Nama Ruang <span className="text-error">*</span></label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. Ruang 1, Aula Utama"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Kapasitas (Siswa)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  placeholder="e.g. 20 (opsional)"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  min={1}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-label-md font-medium text-on-surface-variant">Deskripsi / Lokasi</label>
                <textarea
                  className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-h-[80px]"
                  placeholder="e.g. Gedung A Lantai 2 (opsional)"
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
                  {isLoading ? "Menyimpan..." : editingRoom ? "Simpan Perubahan" : "Tambah Ruang"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
