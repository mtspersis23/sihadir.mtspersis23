import { DashboardLayout } from "../components/dashboard-layout";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { TeacherManagementClient } from "@/src/modules/teachers/components/teacher-management-client";

export default async function TeachersPage() {
  const res = await getTeachersAction();
  const teachers = res.success ? res.data : [];

  return (
    <DashboardLayout>
      <TeacherManagementClient initialTeachers={teachers} />
    </DashboardLayout>
  );
}
