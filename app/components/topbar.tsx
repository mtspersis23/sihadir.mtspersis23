"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/src/modules/auth/actions/login.action";
import { useMobileMenu } from "./mobile-menu-context";
import Link from "next/link";

interface TopbarProps {
  currentUser?: {
    id: string;
    email: string;
    role: string;
    name: string;
  };
}

export function Topbar({ currentUser }: TopbarProps) {
  const pathname = usePathname();
  const { setIsOpen } = useMobileMenu();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Determine title based on pathname
  let title = "SI AA";
  if (pathname.includes("/dashboard")) title = "Ringkasan";
  if (pathname.includes("/students")) title = "Manajemen Siswa";
  if (pathname.includes("/teachers")) title = "Manajemen Guru";
  if (pathname.includes("/classes")) title = "Manajemen Kelas";
  if (pathname.includes("/attendance")) title = "Absen Harian";
  if (pathname.includes("/reports")) title = "Laporan Absensi";

  const name = currentUser?.name || "User";
  const initials = name
    .replace(/[^a-zA-Z\s]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");

  const displayInitials = initials || "U";
  const isSystemAdmin = currentUser?.role === "ADMIN";

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/login";
  };

  const getRoleLabel = (role: string | undefined) => {
    if (!role) return "";
    switch (role) {
      case "ADMIN":
        return "Admin";
      case "CURRICULUM":
        return "Wakamad Kurikulum";
      case "TEACHER":
        return "Guru / Asatidz";
      case "STAFF":
        return "Guru Piket / Staff";
      default:
        return role;
    }
  };

  return (
    <>
      {/* Dropdown Backdrop to close on click outside */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}

      {/* Mobile Header */}
      <header className="xl:hidden flex justify-between items-center w-full px-container-padding h-16 bg-surface border-b border-outline-variant">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-all"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <h1 className="text-headline-sm font-headline-sm text-primary font-bold">SI AA</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile Profile Dropdown Container */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center overflow-hidden border border-outline-variant cursor-pointer font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {displayInitials}
            </button>

            {/* Mobile Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl z-50 py-2 divide-y divide-outline-variant/50">
                <div className="px-4 py-2.5">
                  <p className="text-body-sm font-bold text-on-surface truncate">{name}</p>
                  <p className="text-[10px] text-on-surface-variant truncate font-medium mt-0.5">{currentUser?.email}</p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 text-[9px] font-bold rounded-full bg-secondary-container text-on-secondary-container uppercase">
                    {getRoleLabel(currentUser?.role)}
                  </span>
                </div>
                <div className="py-1">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-body-sm text-on-surface hover:bg-surface-container transition-colors font-medium"
                  >
                    <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
                    Ganti Password
                  </Link>
                  {isSystemAdmin && (
                    <Link
                      href="/dashboard/users"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-body-sm text-on-surface hover:bg-surface-container transition-colors font-medium"
                    >
                      <span className="material-symbols-outlined text-[18px]">group</span>
                      Manajemen Akun
                    </Link>
                  )}
                </div>
                <div className="py-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-body-sm text-error hover:bg-error-container/10 transition-colors font-bold text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Contextual Actions Header */}
      <header className="hidden xl:flex justify-between items-center w-full px-container-padding h-16 bg-surface shrink-0 border-b border-outline-variant">
        <div className="flex-1 flex items-center">
          {pathname.includes("/attendance") ? (
            <div className="text-headline-sm font-headline-sm text-on-surface font-semibold">
              {title}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <div className="relative hidden md:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input
              className="w-full lg:w-64 xl:w-96 pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-full text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
              placeholder="Cari..."
              type="text"
            />
          </div>
          <button aria-label="notifications" className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-all relative">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full"></span>
          </button>
          <button aria-label="help" className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-all">
            <span className="material-symbols-outlined">help</span>
          </button>

          {/* Desktop Profile Dropdown Container */}
          <div className="relative ml-2">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-9 h-9 rounded-full overflow-hidden border border-outline-variant bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm"
              title={name}
            >
              {displayInitials}
            </button>

            {/* Desktop Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl z-50 py-2 divide-y divide-outline-variant/50">
                <div className="px-4 py-2.5">
                  <p className="text-body-sm font-bold text-on-surface truncate">{name}</p>
                  <p className="text-[10px] text-on-surface-variant truncate font-medium mt-0.5">{currentUser?.email}</p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 text-[9px] font-bold rounded-full bg-secondary-container text-on-secondary-container uppercase">
                    {getRoleLabel(currentUser?.role)}
                  </span>
                </div>
                <div className="py-1">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-body-sm text-on-surface hover:bg-surface-container-high transition-colors font-semibold"
                  >
                    <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
                    Pengaturan Profil
                  </Link>
                  {isSystemAdmin && (
                    <Link
                      href="/dashboard/users"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-body-sm text-on-surface hover:bg-surface-container-high transition-colors font-semibold"
                    >
                      <span className="material-symbols-outlined text-[18px]">group</span>
                      Manajemen Akun
                    </Link>
                  )}
                </div>
                <div className="py-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-body-sm text-error hover:bg-error-container/10 transition-colors font-bold text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
