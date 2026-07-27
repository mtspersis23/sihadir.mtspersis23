"use client";

import { useState, useEffect, useTransition } from "react";
import { Gender, Role } from "@prisma/client";
import { createStaffAction, updateStaffAction, deleteStaffAction } from "../actions/staff.action";
import { useRouter } from "next/navigation";

interface Teacher {
  id: string;
  name: string;
  nip: string | null;
  gender: string;
  phone: string;
  user?: {
    email: string;
    role: string;
  } | null;
}

interface Staff {
  id: string;
  name: string;
  nip: string | null;
  gender: Gender;
  phone: string;
  roleName: string;
  status: string;
  teacherId: string | null;
  teacher?: Teacher | null;
  user?: {
    email: string;
    role: string;
  } | null;
}

interface StaffManagementClientProps {
  initialStaffs: Staff[];
  teachers: Teacher[];
  userRole?: string;
}

export function StaffManagementClient({ initialStaffs, teachers, userRole = "TEACHER" }: StaffManagementClientProps) {
  const isReadOnly = userRole === "TEACHER";
  const router = useRouter();
  const [staffs, setStaffs] = useState<Staff[]>(initialStaffs);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Form Fields
  const [isDualRole, setIsDualRole] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("MALE");
  const [phone, setPhone] = useState(false || "");
  const [nip, setNip] = useState("");
  const [roleName, setRoleName] = useState("");
  const [rolePreset, setRolePreset] = useState("Guru Piket");
  const [customRoleName, setCustomRoleName] = useState("");

  // User Account Fields
  const [createAccount, setCreateAccount] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "CURRICULUM" | "TEACHER" | "STAFF">("STAFF");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [isPending, startTransition] = useTransition();

  const filteredStaffs = staffs.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.roleName.toLowerCase().includes(search.toLowerCase()) ||
      (s.nip && s.nip.includes(search))
  );

  // Pre-fill form fields when a teacher is selected for dual role
  useEffect(() => {
    if (isDualRole && selectedTeacherId) {
      const teacher = teachers.find((t) => t.id === selectedTeacherId);
      if (teacher) {
        setName(teacher.name);
        setGender(teacher.gender as Gender);
        setPhone(teacher.phone);
        setNip(teacher.nip ?? "");
      }
    }
  }, [isDualRole, selectedTeacherId, teachers]);

  function handleAddNew() {
    setEditingStaff(null);
    setIsDualRole(false);
    setSelectedTeacherId("");
    setName("");
    setGender("MALE");
    setPhone("");
    setNip("");
    setRolePreset("Guru Piket");
    setCustomRoleName("");
    setRoleName("Guru Piket");
    setCreateAccount(false);
    setEmail("");
    setPassword("");
    setRole("STAFF");
    setError(null);
    setShowModal(true);
  }

  function handleEdit(staff: Staff) {
    setEditingStaff(staff);
    setIsDualRole(!!staff.teacherId);
    setSelectedTeacherId(staff.teacherId ?? "");
    setName(staff.name);
    setGender(staff.gender);
    setPhone(staff.phone);
    setNip(staff.nip ?? "");
    const presets = ["Guru Piket", "Tata Usaha (TU)", "Kesiswaan / Kesantrian", "Bendahara / Keuangan", "Perpustakaan"];
    if (presets.includes(staff.roleName)) {
      setRolePreset(staff.roleName);
      setCustomRoleName("");
    } else {
      setRolePreset("CUSTOM");
      setCustomRoleName(staff.roleName);
    }
    setRoleName(staff.roleName);
    setCreateAccount(!!staff.user?.email);
    setEmail(staff.user?.email || "");
    setPassword("");
    setRole((staff.user?.role as any) || "STAFF");
    setError(null);
    setShowModal(true);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Apakah Anda yakin ingin menghapus data staff "${name}"?`)) return;
    setMessage(null);

    const res = await deleteStaffAction(id);
    if (res.success) {
      setStaffs((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", text: `Data staff "${name}" berhasil dihapus.` });
      startTransition(() => router.refresh());
    } else {
      setMessage({ type: "error", text: res.error || "Gagal menghapus data staff." });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const input = {
      name,
      gender,
      phone,
      roleName,
      nip: nip === "" ? null : nip,
      teacherId: isDualRole && selectedTeacherId !== "" ? selectedTeacherId : null,
      email: isDualRole ? null : (createAccount ? email : null),
      password: isDualRole ? null : (createAccount && password ? password : null),
      role: isDualRole ? "STAFF" : role,
    };

    const res = editingStaff
      ? await updateStaffAction(editingStaff.id, input)
      : await createStaffAction(input);

    setIsLoading(false);

    if (res.success && res.data) {
      const selectedTeacher = isDualRole ? teachers.find((t) => t.id === selectedTeacherId) : null;
      const savedData = {
        ...res.data,
        teacher: selectedTeacher,
        user: isDualRole ? null : (createAccount ? { email, role } : null),
      } as Staff;

      if (editingStaff) {
        setStaffs((prev) => prev.map((s) => (s.id === editingStaff.id ? savedData : s)));
        setMessage({ type: "success", text: "Data staff berhasil diperbarui." });
      } else {
        setStaffs((prev) => [savedData, ...prev]);
        setMessage({ type: "success", text: "Data staff berhasil ditambahkan." });
      }
      setShowModal(false);
      startTransition(() => router.refresh());
    } else {
      setError(res.error || "Terjadi kesalahan.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Manajemen Staff</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
            Kelola data staf madrasah (TU, Keuangan, Perpustakaan, dsb.) termasuk guru yang merangkap jabatan.
          </p>
        </div>
        {!isReadOnly && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary/90 transition-colors shadow-sm cursor-pointer font-bold shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Tambah Staff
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

      {/* Table & Toolbar Container */}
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
              placeholder="Cari staff (Nama, NIP, Peran)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-low text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-4 px-6">Nama Staff</th>
                <th className="py-4 px-6">Jabatan / Peran</th>
                <th className="py-4 px-6">NIP</th>
                <th className="py-4 px-6">Telepon</th>
                <th className="py-4 px-6">Status Jabatan</th>
                {!isReadOnly && <th className="py-4 px-6 text-right w-32">Aksi</th>}
              </tr>
            </thead>
            <tbody className="text-body-sm text-on-surface divide-y divide-surface-variant">
              {filteredStaffs.length > 0 ? (
                filteredStaffs.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-on-surface">{s.name}</div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {s.teacherId && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium inline-block">
                            Rangkap Guru
                          </span>
                        )}
                        {(s.user?.email || s.teacher?.user?.email) && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold inline-block" title={s.user?.email || s.teacher?.user?.email}>
                            🔑 {s.user?.email || s.teacher?.user?.email} {!isReadOnly && `(${s.user?.role || s.teacher?.user?.role})`}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-primary">{s.roleName}</td>
                    <td className="py-3.5 px-6 text-on-surface-variant font-medium">{s.nip ?? "-"}</td>
                    <td className="py-3.5 px-6 text-on-surface-variant">{s.phone}</td>
                    <td className="py-3.5 px-6">
                      {s.status === "ACTIVE" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-error-container text-on-error-container">
                          <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                          Nonaktif
                        </span>
                      )}
                    </td>
                    {!isReadOnly && (
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(s)}
                            className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                            title="Edit Staff"
                          >
                            <span className="material-symbols-outlined text-[20px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(s.id, s.name)}
                            className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Staff"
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
                  <td colSpan={isReadOnly ? 5 : 6} className="py-8 text-center text-on-surface-variant">
                    Tidak ada data staff ditemukan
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
          <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl border border-outline-variant flex flex-col max-h-[90vh] overflow-hidden animate-scale-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface shrink-0">
              <h2 className="text-title-md font-semibold text-on-surface">
                {editingStaff ? "Edit Data Staff" : "Tambah Data Staff"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto">
              {error && (
                <div className="p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  {error}
                </div>
              )}

              {/* Mode Select (Dual Role vs New Input) - only visible on create */}
              {!editingStaff && (
                <div className="space-y-2">
                  <label className="text-label-md font-medium text-on-surface-variant">Metode Pendaftaran</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDualRole(false);
                        setSelectedTeacherId("");
                        setName("");
                        setPhone("");
                        setNip("");
                      }}
                      className={`p-3 rounded-lg border text-xs font-bold text-center transition-all ${
                        !isDualRole
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-outline-variant hover:bg-surface-container"
                      }`}
                    >
                      Input Staff Baru
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsDualRole(true)}
                      className={`p-3 rounded-lg border text-xs font-bold text-center transition-all ${
                        isDualRole
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-outline-variant hover:bg-surface-container"
                      }`}
                    >
                      Pilih dari Guru (Rangkap)
                    </button>
                  </div>
                </div>
              )}

              {/* Teacher Dropdown selector for Dual Role */}
              {isDualRole && !editingStaff && (
                <div className="space-y-1.5">
                  <label className="text-label-md font-medium text-on-surface-variant">Pilih Guru <span className="text-error">*</span></label>
                  <select
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    required
                    className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                  >
                    <option value="">-- Pilih Guru Asatidz --</option>
                    {teachers
                      .filter((t) => !staffs.some((s) => s.teacherId === t.id))
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Profile Fields */}
              <div className="space-y-4 pt-2 border-t border-outline-variant/30">
                <div className="space-y-1.5">
                  <label className="text-label-md font-medium text-on-surface-variant">Nama Staff <span className="text-error">*</span></label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isDualRole}
                    required
                    placeholder="Nama lengkap..."
                    className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-surface-container disabled:opacity-75"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-label-md font-medium text-on-surface-variant">Jenis Kelamin <span className="text-error">*</span></label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as Gender)}
                      disabled={isDualRole}
                      className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-surface-container disabled:opacity-75 cursor-pointer"
                    >
                      <option value="MALE">Laki-laki</option>
                      <option value="FEMALE">Perempuan</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-label-md font-medium text-on-surface-variant">NIP <span className="opacity-60">(opsional)</span></label>
                    <input
                      type="text"
                      value={nip}
                      onChange={(e) => setNip(e.target.value)}
                      disabled={isDualRole}
                      placeholder="Nomor induk pegawai..."
                      className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-surface-container disabled:opacity-75"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-label-md font-medium text-on-surface-variant">Nomor Telepon / WA <span className="text-error">*</span></label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isDualRole}
                    required
                    placeholder="Nomor HP aktif..."
                    className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all disabled:bg-surface-container disabled:opacity-75"
                  />
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-label-md font-medium text-on-surface-variant">Jabatan / Peran Staff <span className="text-error">*</span></label>
                    <select
                      value={rolePreset}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRolePreset(val);
                        if (val !== "CUSTOM") {
                          setRoleName(val);
                        } else {
                          setRoleName(customRoleName);
                        }
                      }}
                      className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                    >
                      <option value="Guru Piket">Guru Piket</option>
                      <option value="Tata Usaha (TU)">Tata Usaha (TU)</option>
                      <option value="Kesiswaan / Kesantrian">Kesiswaan / Kesantrian</option>
                      <option value="Bendahara / Keuangan">Bendahara / Keuangan</option>
                      <option value="Perpustakaan">Perpustakaan</option>
                      <option value="CUSTOM">Tulis Kustom...</option>
                    </select>
                  </div>

                  {rolePreset === "CUSTOM" && (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-label-md font-medium text-on-surface-variant">Tulis Nama Jabatan Kustom <span className="text-error">*</span></label>
                      <input
                        type="text"
                        value={customRoleName}
                        onChange={(e) => {
                          setCustomRoleName(e.target.value);
                          setRoleName(e.target.value);
                        }}
                        required={rolePreset === "CUSTOM"}
                        placeholder="Contoh: IT Support, Keamanan"
                        className="w-full px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Account Login Option */}
              {!isDualRole && (
                <>
                  <div className="pt-2 border-t border-outline-variant/50">
                    <label className="flex items-center gap-2 cursor-pointer py-1 select-none">
                      <input
                        type="checkbox"
                        checked={createAccount}
                        onChange={(e) => setCreateAccount(e.target.checked)}
                        className="w-4 h-4 text-primary bg-surface-container-lowest border border-outline-variant rounded focus:ring-primary focus:ring-2 accent-primary"
                      />
                      <span className="text-label-md font-semibold text-on-surface">Buat/Ubah Akun Login Staff</span>
                    </label>
                  </div>

                  {createAccount && (
                    <div className="space-y-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/50 animate-fade-in">
                      <div>
                        <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="email">
                          Email Login *
                        </label>
                        <input
                          id="email"
                          type="email"
                          required={createAccount}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="Contoh: staff@sihadir.com"
                        />
                      </div>

                      <div>
                        <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="password">
                          Password {editingStaff ? "(Kosongkan jika tidak diubah)" : "*"}
                        </label>
                        <input
                          id="password"
                          type="password"
                          required={createAccount && !editingStaff}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder={editingStaff ? "Minimal 6 karakter jika diubah" : "Minimal 6 karakter"}
                        />
                      </div>

                      <div>
                        <label className="block text-label-md font-semibold text-on-surface-variant mb-1" htmlFor="role">
                          Peran Sistem (Role) *
                        </label>
                        <select
                          id="role"
                          required={createAccount}
                          value={role}
                          onChange={(e) => setRole(e.target.value as any)}
                          className="w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                        >
                          <option value="STAFF">Staf (STAFF)</option>
                          <option value="CURRICULUM">Kurikulum (CURRICULUM)</option>
                          <option value="ADMIN">Administrator (ADMIN)</option>
                          <option value="TEACHER">Guru (TEACHER)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </>
              )}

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
                  {isLoading ? "Menyimpan..." : editingStaff ? "Simpan Perubahan" : "Tambah Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
