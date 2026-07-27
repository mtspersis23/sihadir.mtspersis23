import { DashboardLayout } from "../components/dashboard-layout";
import { getStaffsAction } from "@/src/modules/staff/actions/staff.action";
import { getTeachersAction } from "@/src/modules/teachers/actions/teacher.action";
import { StaffManagementClient } from "@/src/modules/staff/components/staff-management-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";

export default async function StaffPage() {
  const sessionRes = await getCurrentSessionAction();
  const userRole = sessionRes.data?.user.role || "TEACHER";

  const [staffsRes, teachersRes] = await Promise.all([
    getStaffsAction(),
    getTeachersAction(),
  ]);

  const staffs = staffsRes.success && staffsRes.data ? staffsRes.data : [];
  const teachers = teachersRes.success && teachersRes.data ? teachersRes.data : [];

  return (
    <DashboardLayout>
      <StaffManagementClient initialStaffs={staffs as any} teachers={teachers} userRole={userRole} />
    </DashboardLayout>
  );
}
