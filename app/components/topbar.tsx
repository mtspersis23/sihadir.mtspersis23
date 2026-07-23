"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/src/modules/auth/actions/login.action";

export function Topbar() {
  const pathname = usePathname();

  // Determine title based on pathname
  let title = "SIHADIR";
  if (pathname.includes("/dashboard")) title = "Overview";
  if (pathname.includes("/students")) title = "Student Management";
  if (pathname.includes("/teachers")) title = "Teacher Management";
  if (pathname.includes("/classes")) title = "Class Management";
  if (pathname.includes("/attendance")) title = "Record Student Attendance";
  if (pathname.includes("/reports")) title = "Attendance Reports";

  return (
    <>
      {/* Mobile Header */}
      <header className="xl:hidden flex justify-between items-center w-full px-container-padding h-16 bg-surface/80 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant">
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-all">
            <span className="material-symbols-outlined">menu</span>
          </button>
          <h1 className="text-headline-sm font-headline-sm text-primary font-bold">SIHADIR</h1>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden border border-outline-variant cursor-pointer">
              <span className="material-symbols-outlined text-sm">person</span>
           </div>
           <button 
             onClick={async () => {
               await logoutAction();
               window.location.href = "/login";
             }}
             aria-label="logout" 
             className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container transition-all"
             title="Keluar"
           >
             <span className="material-symbols-outlined text-sm">logout</span>
           </button>
        </div>
      </header>

      {/* Desktop Contextual Actions Header */}
      <header className="hidden xl:flex justify-between items-center w-full px-container-padding h-16 bg-surface/80 backdrop-blur-md sticky top-0 z-40 shrink-0 border-b border-outline-variant">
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
              placeholder="Search..." 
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
          <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant ml-2 bg-secondary-container flex items-center justify-center text-on-secondary-container" title="Administrator">
            <span className="font-bold text-xs">AD</span>
          </div>
          <button 
            onClick={async () => {
              await logoutAction();
              window.location.href = "/login";
            }}
            aria-label="logout" 
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-all"
            title="Keluar"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </header>
    </>
  );
}
