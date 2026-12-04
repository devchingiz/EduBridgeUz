import { DashboardChrome } from "@/components/dashboard/dashboard-chrome";
import { isAdminPanelRole, isStaff, ROLE_LABELS } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";
import type { WorkspaceStatus } from "@/lib/auth/dal";

export function DashboardShell({
  user,
  status,
  children,
}: {
  user: SessionUser;
  status: WorkspaceStatus;
  children: React.ReactNode;
}) {
  return (
    <DashboardChrome
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      roleLabel={ROLE_LABELS[user.role]}
      staff={isStaff(user.role)}
      admin={isAdminPanelRole(user.role)}
      minor={status.isMinor}
    >
      {children}
    </DashboardChrome>
  );
}
