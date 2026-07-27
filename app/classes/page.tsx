import { DashboardLayout } from "../components/dashboard-layout";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { getExamRoomsAction } from "@/src/modules/exam-rooms/actions/get-exam-rooms.action";
import { ClassManagementClient } from "@/src/modules/classes/components/class-management-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

export default async function ClassesPage() {
  const sessionRes = await getCurrentSessionAction();
  const userRole = sessionRes.data?.user.role || "TEACHER";

  const [classesRes, teachersRes, examRoomsRes] = await Promise.all([
    getClassesAction(),
    getTeachersAction(),
    getExamRoomsAction(),
  ]);

  const classes = classesRes.success && classesRes.data ? classesRes.data : [];
  const teachers = teachersRes.success && teachersRes.data ? teachersRes.data : [];
  const examRooms = examRoomsRes.success && examRoomsRes.data ? examRoomsRes.data : [];

  return (
    <DashboardLayout>
      <ClassManagementClient initialClasses={classes} teachers={teachers} examRooms={examRooms} userRole={userRole} />
    </DashboardLayout>
  );
}
