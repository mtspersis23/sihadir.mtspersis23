import { DashboardLayout } from "../../components/dashboard-layout";
import { ProfileSettingsClient } from "@/src/modules/auth/components/profile-settings-client";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <ProfileSettingsClient />
      </div>
    </DashboardLayout>
  );
}
