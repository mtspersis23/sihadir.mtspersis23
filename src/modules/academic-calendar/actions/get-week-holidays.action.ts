"use server";

import { DayOfWeek } from "@prisma/client";
import { CheckDateAvailabilityUseCase } from "@/src/modules/academic-calendar/use-cases/check-date-availability.use-case";

const checkDateAvailability = new CheckDateAvailabilityUseCase();

export interface DayHolidayInfo {
  title: string;
  eventType: string;
  color: string | null;
  description: string | null;
}

export type WeekHolidaysMap = Partial<Record<DayOfWeek, DayHolidayInfo>>;

const DAY_OF_WEEK_ORDER: DayOfWeek[] = [
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
];

/**
 * Given any date string (YYYY-MM-DD), compute the Mon–Sat range of that week
 * and return a map of DayOfWeek → holiday info (or undefined if it's a school day).
 */
export async function getWeekHolidaysAction(
  dateStr: string
): Promise<{ success: boolean; data?: WeekHolidaysMap; error?: string }> {
  try {
    // Find Monday of the given week
    const base = new Date(dateStr);
    base.setHours(12, 0, 0, 0);
    const dayOfWeek = base.getDay(); // 0 = Sun, 1 = Mon, …, 6 = Sat
    const distToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(base);
    monday.setDate(base.getDate() + distToMonday);

    const result: WeekHolidaysMap = {};

    for (let i = 0; i < 6; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      day.setHours(12, 0, 0, 0);

      const dayEnum = DAY_OF_WEEK_ORDER[i];

      const availability = await checkDateAvailability.execute(day);

      if (!availability.isSchoolDay) {
        result[dayEnum] = {
          title: availability.event?.title ?? "Libur Mingguan",
          eventType: availability.event?.eventType ?? "HOLIDAY",
          color: (availability.event as any)?.color ?? null,
          description: availability.event?.description ?? null,
        };
      }
    }

    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
