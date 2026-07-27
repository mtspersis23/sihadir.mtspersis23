import { DashboardLayout } from "../../components/dashboard-layout";
import { UserManagementClient } from "@/src/modules/users/components/user-management-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { getUsersAction } from "@/src/modules/users/actions/user-management.action";
import { redirect } from "next/navigation";

export default async function UserManagementPage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const { user } = sessionRes.data;
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const usersRes = await getUsersAction();
  const users = usersRes.success && usersRes.data ? usersRes.data : [];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <UserManagementClient
          initialUsers={users as any}
          currentUserId={user.id}
        />
      </div>
    </DashboardLayout>
  );
}
