import { prisma } from "@/src/common/lib/prisma";

export interface UpdateSettingsData {
  schoolName: string;
  principalName?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  gpsRadius: number;
}

export class SettingsRepository {
  async getSettings() {
    // Return or create default settings if somehow missing
    let settings = await prisma.schoolSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.schoolSettings.create({
        data: {
          id: "default",
          schoolName: "MTs Persis 23 Cirengit",
          gpsRadius: 50,
        },
      });
    }

    return settings;
  }

  async updateSettings(data: UpdateSettingsData) {
    return prisma.schoolSettings.update({
      where: { id: "default" },
      data,
    });
  }
}
