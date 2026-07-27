import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { getCurrentSessionAction } from "@/src/modules/auth/actions/get-session.action";
import { redirect } from "next/navigation";
import { MobileMenuProvider } from "./mobile-menu-context";
import { IdleLogoutGuard } from "@/src/common/components/idle-logout-guard";

export async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sessionRes = await getCurrentSessionAction();
  if (!sessionRes.success || !sessionRes.data) {
    redirect("/login");
  }

  const role = sessionRes.data.user.role;

  return (
    <MobileMenuProvider>
      <IdleLogoutGuard />
      <div className="bg-surface text-on-surface flex min-h-screen font-body-md w-full">
        <Sidebar role={role} />
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
          <Topbar
            currentUser={{
              id: sessionRes.data.user.id,
              email: sessionRes.data.user.email,
              role,
              name: sessionRes.data.teacher?.name || sessionRes.data.user.email,
            }}
          />
          <main className="flex-1 p-gutter md:p-container-padding overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </MobileMenuProvider>
  );
}
