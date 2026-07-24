import { DashboardLayout } from "../../components/dashboard-layout";
import {
  getSchedulesAction,
  getSubjectsAction,
  getPeriodsAction,
} from "@/src/modules/schedules/actions/schedule.action";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { ScheduleManagementClient } from "@/src/modules/schedules/components/schedule-management-client";

export default async function SchedulesPage() {
  const [schedulesRes, classesRes, teachersRes, subjectsRes, periodsRes] = await Promise.all([
    getSchedulesAction(),
    getClassesAction(),
    getTeachersAction(),
    getSubjectsAction(),
    getPeriodsAction(),
  ]);

  const schedulesData = schedulesRes.success && schedulesRes.data
    ? schedulesRes.data
    : { activeSemester: null, schedules: [] };

  const classes = classesRes.success && classesRes.data ? classesRes.data : [];
  const teachers = teachersRes.success && teachersRes.data ? teachersRes.data : [];
  const subjects = subjectsRes.success && subjectsRes.data ? subjectsRes.data : [];
  const periods = periodsRes.success && periodsRes.data ? periodsRes.data : [];

  return (
    <DashboardLayout>
      <ScheduleManagementClient
        initialData={schedulesData}
        classes={classes}
        teachers={teachers}
        subjects={subjects}
        periods={periods}
      />
    </DashboardLayout>
  );
}
