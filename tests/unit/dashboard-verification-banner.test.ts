import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));
vi.mock("@/components/dashboard/dashboard-nav", () => ({
  DashboardNav: () => null,
}));
vi.mock("@/components/dashboard/logout-button", () => ({
  LogoutButton: () => null,
}));
vi.mock("@/components/layout/theme-toggle", () => ({
  ThemeToggle: () => null,
}));

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { WorkspaceStatus } from "@/lib/auth/dal";

type ShellProps = Omit<React.ComponentProps<typeof DashboardShell>, "children">;
const Shell = DashboardShell as React.ComponentType<ShellProps>;
import type { SessionUser } from "@/lib/auth/session";

const status = {
  isMinor: false,
  guardianConsentRequired: false,
  guardianConsentGranted: false,
  canUseWorkspace: true,
  profile: null,
  profileComplete: false,
} as WorkspaceStatus;

function renderDashboard(
  children: React.ReactNode = React.createElement(
    "p",
    null,
    "Dashboard content",
  ),
): string {
  const user = {
    id: "user-1",
    email: "amina@example.com",
    name: "Amina Karimova",
    role: "STUDENT",
    emailVerifiedAt: null,
    dateOfBirth: new Date("2000-05-10T00:00:00.000Z"),
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  } as SessionUser;

  return renderToStaticMarkup(
    React.createElement(Shell, { user, status }, children),
  );
}

describe("dashboard email verification UX", () => {
  it("keeps the workspace available without a verification banner", () => {
    const html = renderDashboard();

    expect(html).not.toContain("Email verification pending");
    expect(html).not.toContain("Resend verification email");
    expect(html).toContain("Dashboard content");
  });
});
