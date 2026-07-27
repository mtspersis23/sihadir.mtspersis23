import { DashboardLayout } from "../components/dashboard-layout";
import { getStudentsAction } from "@/src/modules/students/actions/student.action";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { StudentManagementClient } from "@/src/modules/students/components/student-management-client";

export default async function StudentsPage() {
  const [sessionRes, studentsRes, classesRes] = await Promise.all([
    getCurrentSessionAction(),
    getStudentsAction(),
    getClassesAction(),
  ]);

  const students = studentsRes.success ? studentsRes.data : [];
  const classes = classesRes.success ? classesRes.data : [];
  const userRole = sessionRes.success && sessionRes.data ? sessionRes.data.user.role : "TEACHER";

  return (
    <DashboardLayout>
      <StudentManagementClient initialStudents={students} classes={classes} userRole={userRole} />
    </DashboardLayout>
  );
}
