import { DashboardLayout } from "../components/dashboard-layout";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { TeacherManagementClient } from "@/src/modules/teachers/components/teacher-management-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

export default async function TeachersPage() {
  const sessionRes = await getCurrentSessionAction();
  const userRole = sessionRes.data?.user.role || "TEACHER";

  const res = await getTeachersAction(false, false);
  const teachers = res.success ? res.data : [];

  return (
    <DashboardLayout>
      <TeacherManagementClient initialTeachers={teachers} userRole={userRole} />
    </DashboardLayout>
  );
}
