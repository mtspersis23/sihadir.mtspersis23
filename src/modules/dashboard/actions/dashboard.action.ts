"use server";

import { GetDashboardStatsUseCase } from "../use-cases/get-dashboard-stats.use-case";

const getStatsUseCase = new GetDashboardStatsUseCase();

export async function getDashboardStatsAction() {
  try {
    const stats = await getStatsUseCase.execute();
    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
