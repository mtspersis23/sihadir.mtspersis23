"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMobileMenu } from "./mobile-menu-context";

interface NavItem {
  href: string;
  icon: string;
  label: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { href: "/dashboard", icon: "dashboard", label: "Dashboard", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/students", icon: "group", label: "Data Siswa", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/teachers", icon: "person_book", label: "Data Guru", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/staff", icon: "badge", label: "Data Staf / TU", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/classes", icon: "school", label: "Data Kelas", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/dashboard/calendar", icon: "event", label: "Kalender Akademik", roles: ["ADMIN", "CURRICULUM", "TEACHER"] },
  { href: "/dashboard/academic-year", icon: "calendar_today", label: "Tahun Akademik", roles: ["ADMIN", "CURRICULUM"] },
  { href: "/subjects", icon: "book", label: "Mata Pelajaran", roles: ["ADMIN", "CURRICULUM"] },
  { href: "/dashboard/schedules", icon: "assignment_ind", label: "Penugasan Mengajar", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/attendance", icon: "how_to_reg", label: "Absen Harian", roles: ["ADMIN", "CURRICULUM", "TEACHER", "STAFF"] },
  { href: "/dashboard/piket", icon: "notification_important", label: "Guru Piket (Monitoring)", roles: ["ADMIN", "CURRICULUM", "STAFF"] },
  { href: "/dashboard/piket/absen-siswa", icon: "group_add", label: "Absen Siswa Harian", roles: ["ADMIN", "CURRICULUM", "STAFF"] },
  { href: "/dashboard/piket/absen-guru", icon: "fact_check", label: "Absen Guru Harian", roles: ["ADMIN", "CURRICULUM", "STAFF"] },
  { href: "/reports", icon: "assessment", label: "Rekap Absen", roles: ["ADMIN", "CURRICULUM", "TEACHER"] },
  { href: "/dashboard/settings", icon: "settings", label: "Pengaturan", roles: ["ADMIN"] },
];

export function Sidebar({ role = "TEACHER" }: { role?: string }) {
  const pathname = usePathname();
  const { isOpen, setIsOpen } = useMobileMenu();

  // Filter items matching the user's role
  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 bg-black/50 z-40 xl:hidden transition-opacity" 
        />
      )}

      {/* Sidebar Content */}
      <aside className={`
        ${isOpen ? "flex fixed inset-y-0 left-0 z-50 shadow-2xl translate-x-0" : "hidden -translate-x-full"} 
        xl:flex xl:translate-x-0 xl:static
        flex-col bg-surface w-sidebar-width h-screen border-r border-outline-variant py-6 shrink-0 transition-transform duration-300 ease-in-out
      `}>
        <div className="px-container-padding mb-8 flex items-center justify-between gap-4">
          <img
            alt="MTs Persis 23 Cirengit Logo"
            className="w-12 h-12 object-contain"
            src="/logo-mts-persis.png"
          />
          <div>
            <h1 className="text-headline-lg font-headline-lg font-bold text-primary">SI AA</h1>
            <p className="text-label-sm font-label-sm text-on-surface-variant">Sistem Informasi Administrasi Asatidz</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 space-y-1 flex flex-col h-full">
          <div className="flex-1 space-y-1">
            {filteredItems
              .filter((item) => item.label !== "Settings")
              .map((item, index) => {
                const isActive =
                  pathname === item.href ||
                  (pathname?.startsWith(item.href) &&
                    item.href !== "#" &&
                    item.href !== "/" &&
                    !navItems.some(
                      (other) =>
                        other.href !== item.href &&
                        other.href.startsWith(item.href) &&
                        pathname?.startsWith(other.href)
                    ));

                return (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-label-md font-label-md transition-all duration-200 group ${isActive
                        ? "bg-primary-container/10 text-primary border-l-4 border-primary font-bold opacity-80"
                        : "text-on-surface-variant hover:bg-surface-container-high"
                      }`}
                  >
                    <span
                      className={`material-symbols-outlined ${isActive ? "fill" : "group-hover:text-primary transition-colors"
                        }`}
                    >
                      {item.icon}
                    </span>
                    <span className="group-hover:translate-x-1 transition-transform">{item.label}</span>
                  </Link>
                );
              })}
          </div>

          {/* Render Settings at the very bottom if allowed */}
          {filteredItems.some((item) => item.label === "Settings") && (
            <div className="pt-4 border-t border-outline-variant mt-auto">
              {filteredItems
                .filter((item) => item.label === "Settings")
                .map((item, index) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={index}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-label-md font-label-md transition-all duration-200 group ${isActive
                          ? "bg-primary-container/10 text-primary border-l-4 border-primary font-bold opacity-80"
                          : "text-on-surface-variant hover:bg-surface-container-high"
                        }`}
                    >
                      <span
                        className={`material-symbols-outlined ${isActive ? "fill" : "group-hover:text-primary transition-colors"
                          }`}
                      >
                        {item.icon}
                      </span>
                      <span className="group-hover:translate-x-1 transition-transform">{item.label}</span>
                    </Link>
                  );
                })}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
