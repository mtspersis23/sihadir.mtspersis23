import { DashboardLayout } from "../../components/dashboard-layout";
import {
  getSchedulesAction,
  getSubjectsAction,
} from "@/src/modules/schedules/actions/schedule.action";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { getExamRoomsAction } from "@/src/modules/exam-rooms/actions/get-exam-rooms.action";
import { ScheduleManagementClient } from "@/src/modules/schedules/components/schedule-management-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getWeekHolidaysAction } from "@/src/modules/academic-calendar/actions/get-week-holidays.action";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function SchedulesPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const sessionRes = await getCurrentSessionAction();
  const userRole = sessionRes.data?.user.role || "TEACHER";

  const todayStr = new Date().toLocaleDateString("en-CA");
  const dateStr = resolvedSearchParams.date || todayStr;

  const [schedulesRes, classesRes, teachersRes, subjectsRes, examRoomsRes, weekHolidaysRes] =
    await Promise.all([
      getSchedulesAction(),
      getClassesAction(),
      getTeachersAction(),
      getSubjectsAction(),
      getExamRoomsAction(),
      getWeekHolidaysAction(dateStr),
    ]);

  const schedulesData = schedulesRes.success && schedulesRes.data
    ? schedulesRes.data
    : { activeSemester: null, scheduleSets: [], activeScheduleSetId: null, schedules: [], periods: [], piketSchedules: [] };

  const classes = classesRes.success && classesRes.data ? classesRes.data : [];
  const teachers = teachersRes.success && teachersRes.data ? teachersRes.data : [];
  const subjects = subjectsRes.success && subjectsRes.data ? subjectsRes.data : [];
  const periods = schedulesData.periods || [];
  const examRooms = examRoomsRes.success && examRoomsRes.data ? examRoomsRes.data : [];
  const weekHolidays = weekHolidaysRes.success && weekHolidaysRes.data ? weekHolidaysRes.data : {};

  return (
    <DashboardLayout>
      <ScheduleManagementClient
        initialData={schedulesData}
        classes={classes}
        teachers={teachers}
        subjects={subjects}
        periods={periods}
        examRooms={examRooms}
        userRole={userRole}
        weekHolidays={weekHolidays}
        initialDateStr={dateStr}
      />
    </DashboardLayout>
  );
}

