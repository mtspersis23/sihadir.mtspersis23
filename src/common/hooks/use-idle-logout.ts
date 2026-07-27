"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/src/modules/auth/actions/login.action";

const INACTIVITY_TIMEOUT = 9 * 60 * 1000; // 9 minutes in ms
const WARNING_TIMEOUT = 60; // 60 seconds countdown

export function useIdleLogout() {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(WARNING_TIMEOUT);
  const router = useRouter();

  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Perform logout action and redirect
  const handleLogout = useCallback(async () => {
    // Clear all timers
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);

    try {
      await logoutAction();
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      router.push("/login");
    }
  }, [router]);

  // Starts the warning countdown timer
  const startWarningCountdown = useCallback(() => {
    setShowWarning(true);
    setCountdown(WARNING_TIMEOUT);

    if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);

    warningIntervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // Trigger logout when countdown reaches zero cleanly in an effect
  useEffect(() => {
    if (showWarning && countdown === 0) {
      if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);
      handleLogout();
    }
  }, [showWarning, countdown, handleLogout]);

  // Resets the inactivity timer
  const resetInactivityTimer = useCallback(() => {
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);

    activityTimeoutRef.current = setTimeout(() => {
      startWarningCountdown();
    }, INACTIVITY_TIMEOUT);
  }, [startWarningCountdown]);

  // Extends the session from the modal
  const extendSession = useCallback(() => {
    // Hide warning
    setShowWarning(false);
    setCountdown(WARNING_TIMEOUT);

    // Clear warning interval
    if (warningIntervalRef.current) {
      clearInterval(warningIntervalRef.current);
      warningIntervalRef.current = null;
    }

    // Reset inactivity check
    resetInactivityTimer();
  }, [resetInactivityTimer]);

  useEffect(() => {
    // Do not attach global event listeners if the warning modal is currently shown
    if (showWarning) return;

    const handleUserActivity = () => {
      resetInactivityTimer();
    };

    // Attach listeners
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart", "click"];
    events.forEach((event) => {
      window.addEventListener(event, handleUserActivity);
    });

    // Start initial timer
    resetInactivityTimer();

    return () => {
      // Clean up listeners
      events.forEach((event) => {
        window.removeEventListener(event, handleUserActivity);
      });
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    };
  }, [showWarning, resetInactivityTimer]);

  useEffect(() => {
    // Cleanup everything on unmount
    return () => {
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
      if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);
    };
  }, []);

  return {
    showWarning,
    countdown,
    extendSession,
    handleLogout,
  };
}
