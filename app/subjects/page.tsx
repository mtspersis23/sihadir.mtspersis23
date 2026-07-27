import { DashboardLayout } from "../components/dashboard-layout";
import { getSubjectsAction } from "@/src/modules/subjects/actions/subject.action";
import { SubjectManagementClient } from "@/src/modules/subjects/components/subject-management-client";

export default async function SubjectsPage() {
  const res = await getSubjectsAction();
  const subjects = res.success && res.data ? res.data : [];

  return (
    <DashboardLayout>
      <SubjectManagementClient initialSubjects={subjects} />
    </DashboardLayout>
  );
}
