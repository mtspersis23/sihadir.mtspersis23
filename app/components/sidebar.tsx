"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { href: "/teachers", icon: "person_book", label: "Teachers" },
  { href: "#", icon: "badge", label: "Staff" },
  { href: "/students", icon: "group", label: "Students" },
  { href: "/classes", icon: "school", label: "Classes" },
  { href: "#", icon: "book", label: "Subjects" },
  { href: "#", icon: "calendar_today", label: "Academic Year" },
  { href: "#", icon: "event_note", label: "Semester" },
  { href: "/dashboard/schedules", icon: "assignment_ind", label: "Teaching Assignments" },
  { href: "/attendance", icon: "how_to_reg", label: "Student Attendance" },
  { href: "/dashboard/piket", icon: "notification_important", label: "Guru Piket (Monitoring)" },
  { href: "#", icon: "person_check", label: "Teacher Attendance" },
  { href: "/reports", icon: "assessment", label: "Reports" },
  { href: "#", icon: "settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden xl:flex flex-col bg-surface w-sidebar-width h-screen sticky top-0 left-0 border-r border-outline-variant shadow-sm py-6 shrink-0 z-50">
      <div className="px-container-padding mb-8 flex items-center gap-4">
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
      <nav className="flex-1 overflow-y-auto px-4 space-y-1">
        {navItems.map((item, index) => {
          const isActive = pathname === item.href || (pathname?.startsWith(item.href) && item.href !== "#" && item.href !== "/");

          return (
            <Link
              key={index}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-label-md font-label-md transition-all duration-200 group ${isActive
                  ? "bg-primary-container/10 text-primary border-l-4 border-primary font-bold opacity-80"
                  : "text-on-surface-variant hover:bg-surface-container-high"
                } ${item.label === 'Settings' ? 'mt-auto' : ''}`}
            >
              <span className={`material-symbols-outlined ${isActive ? 'fill' : 'group-hover:text-primary transition-colors'}`}>
                {item.icon}
              </span>
              <span className="group-hover:translate-x-1 transition-transform">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
