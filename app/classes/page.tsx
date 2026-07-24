import { DashboardLayout } from "../components/dashboard-layout";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { ClassManagementClient } from "@/src/modules/classes/components/class-management-client";

export default async function ClassesPage() {
  const [classesRes, teachersRes] = await Promise.all([
    getClassesAction(),
    getTeachersAction(),
  ]);

  const classes = classesRes.success ? classesRes.data : [];
  const teachers = teachersRes.success ? teachersRes.data : [];

  return (
    <DashboardLayout>
      <ClassManagementClient initialClasses={classes} teachers={teachers} />
    </DashboardLayout>
  );
}
