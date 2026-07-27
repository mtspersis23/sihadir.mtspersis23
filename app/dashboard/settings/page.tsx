import { DashboardLayout } from "../../components/dashboard-layout";
import { getSettingsAction } from "@/src/modules/settings/actions/settings.action";
import { SettingsClient } from "@/src/modules/settings/components/settings-client";

export default async function SettingsPage() {
  const res = await getSettingsAction();
  const settings = res.success && res.data ? res.data : {
    id: "default",
    schoolName: "MTs Persis 23 Cirengit",
    principalName: null,
    address: null,
    latitude: null,
    longitude: null,
    gpsRadius: 50,
    updatedAt: new Date()
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <SettingsClient initialSettings={settings} />
      </div>
    </DashboardLayout>
  );
}
