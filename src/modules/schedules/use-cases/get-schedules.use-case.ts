import { ScheduleRepository } from "../repositories/schedule.repository";
import { AcademicCycleRepository } from "@/src/common/repositories/academic-cycle.repository";
import { ScheduleSetRepository } from "@/src/modules/schedule-sets/repositories/schedule-set.repository";
import { PeriodRepository } from "../repositories/period.repository";
import { prisma } from "@/src/common/lib/prisma";

export class GetSchedulesUseCase {
  constructor(
    private scheduleRepo = new ScheduleRepository(),
    private academicCycleRepo = new AcademicCycleRepository(),
    private scheduleSetRepo = new ScheduleSetRepository(),
    private periodRepo = new PeriodRepository()
  ) {}

  async execute(scheduleSetId?: string | null) {
    const activeSemester = await this.academicCycleRepo.getActiveSemester();
    if (!activeSemester) {
      return {
        activeSemester: null,
        scheduleSets: [],
        activeScheduleSetId: null,
        schedules: [],
        periods: [],
        piketSchedules: [],
      };
    }

    // Get all schedule sets for this semester
    const scheduleSets = await this.scheduleSetRepo.findAll(activeSemester.id);
    
    // Determine active schedule set ID
    let targetSetId: string | null | undefined = scheduleSetId;
    
    // Find if there is an active set in the database
    const dbActiveSet = scheduleSets.find((s) => s.isActive);
    
    if (targetSetId === undefined) {
      // Fallback to whichever is active, or first set, or null if none
      targetSetId = dbActiveSet ? dbActiveSet.id : (scheduleSets[0]?.id || null);
    }

    const schedules = await this.scheduleRepo.findAll(activeSemester.id, targetSetId);
    const periods = targetSetId ? await this.periodRepo.findAll(targetSetId) : [];

    // Query PiketSchedules for the active set
    const piketSchedules = targetSetId
      ? await prisma.piketSchedule.findMany({
          where: { scheduleSetId: targetSetId },
          include: {
            teacher: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        })
      : [];
    
    return {
      activeSemester: {
        id: activeSemester.id,
        name: activeSemester.name,
        academicYear: activeSemester.academicYear.name,
      },
      scheduleSets,
      activeScheduleSetId: targetSetId,
      schedules,
      periods,
      piketSchedules,
    };
  }
}
