"use client";

import React from "react";
import { useIdleLogout } from "../hooks/use-idle-logout";

export function IdleLogoutGuard() {
  const { showWarning, countdown, extendSession, handleLogout } = useIdleLogout();

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="bg-surface-container-highest max-w-md w-full rounded-2xl border border-outline-variant p-6 shadow-2xl flex flex-col items-center text-center space-y-4 animate-[scale-in_0.2s_ease-out]">
        {/* Warning Icon */}
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 animate-pulse">
          <span className="material-symbols-outlined text-[36px]">hourglass_empty</span>
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h3 className="text-headline-sm font-bold text-on-surface">Sesi Anda Akan Berakhir</h3>
          <p className="text-body-sm text-on-surface-variant">
            Anda telah tidak aktif selama beberapa waktu. Untuk alasan keamanan, Anda akan otomatis keluar dalam:
          </p>
        </div>

        {/* Big Countdown Timer */}
        <div className="text-[48px] font-black text-amber-500 tracking-tight leading-none py-2 font-mono">
          {countdown} <span className="text-body-md font-bold text-on-surface-variant">detik</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
          <div
            className="bg-amber-500 h-full transition-all duration-1000 ease-linear"
            style={{ width: `${(countdown / 60) * 100}%` }}
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 px-4 py-2.5 border border-outline-variant rounded-xl text-body-sm font-semibold text-error hover:bg-error-container/10 active:scale-[0.98] transition-all cursor-pointer"
          >
            Keluar Sekarang
          </button>
          <button
            type="button"
            onClick={extendSession}
            className="flex-1 px-4 py-2.5 bg-primary text-on-primary rounded-xl text-body-sm font-bold hover:bg-surface-tint active:scale-[0.98] transition-all cursor-pointer shadow-md"
          >
            Lanjutkan Sesi
          </button>
        </div>
      </div>
    </div>
  );
}
