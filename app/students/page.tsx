import { DashboardLayout } from "../components/dashboard-layout";
import { getStudentsAction } from "@/src/modules/students/actions/student.action";
import { getClassesAction } from "@/src/modules/classes/actions/class.action";
import { StudentManagementClient } from "@/src/modules/students/components/student-management-client";

export default async function StudentsPage() {
  const [studentsRes, classesRes] = await Promise.all([
    getStudentsAction(),
    getClassesAction(),
  ]);

  const students = studentsRes.success ? studentsRes.data : [];
  const classes = classesRes.success ? classesRes.data : [];

  return (
    <DashboardLayout>
      <StudentManagementClient initialStudents={students} classes={classes} />
    </DashboardLayout>
  );
}
