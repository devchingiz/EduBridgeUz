"use client";

import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, useState } from "react";

import { logoutAction } from "@/app/(auth)/actions";
import { Logo } from "@/components/brand/logo";
import { UniversitySearchInput } from "@/components/catalog/university-search-input";
import { TelegramSupportCompact } from "@/components/contact/telegram-support";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Role } from "@prisma/client";

import { initials } from "./profile-completion";

const SIDEBAR_STORAGE_KEY = "edubridge:sidebar";
const sidebarListeners = new Set<() => void>();

function subscribeSidebar(listener: () => void) {
  sidebarListeners.add(listener);
  return () => sidebarListeners.delete(listener);
}

function getSidebarSnapshot() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "collapsed";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot() {
  return false;
}

function setSidebarSnapshot(collapsed: boolean) {
  try {
    window.localStorage.setItem(
      SIDEBAR_STORAGE_KEY,
      collapsed ? "collapsed" : "expanded",
    );
  } catch {
    // Ignore storage failures; the active session still gets the new state.
  }
  for (const listener of sidebarListeners) listener();
}

const SECTION_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/universities": "Discover Universities",
  "/dashboard/scholarships": "Explore Scholarships",
  "/dashboard/applications": "My Applications",
  "/dashboard/advisor": "AI Advisor",
  "/dashboard/favorites": "Saved Universities",
  "/dashboard/resources": "Resources",
  "/dashboard/profile": "Profile",
  "/dashboard/settings": "Settings",
  "/dashboard/documents": "Documents",
  "/dashboard/calendar": "Calendar",
  "/dashboard/notifications": "Notifications",
  "/dashboard/comparison": "Compare",
  "/dashboard/notes": "Study notes",
};

function sectionTitle(pathname: string | null): string {
  if (!pathname) return "Student workspace";
  if (SECTION_TITLES[pathname]) return SECTION_TITLES[pathname];
  const match = Object.keys(SECTION_TITLES)
    .filter((key) => key !== "/dashboard" && pathname.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? SECTION_TITLES[match] : "Student workspace";
}

export function DashboardChrome({
  children,
  user,
  roleLabel,
  staff,
  admin,
  minor,
}: {
  children: React.ReactNode;
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
  roleLabel: string;
  staff: boolean;
  admin: boolean;
  minor: boolean;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleSidebar() {
    setSidebarSnapshot(!collapsed);
  }

  const currentTitle = sectionTitle(pathname);
  const monogram = initials(user.name);

  return (
    <div className="dashboard-canvas min-h-dvh">
      <aside
        className={`border-border/80 bg-card/88 fixed inset-y-0 left-0 z-40 hidden flex-col border-r shadow-[18px_0_50px_-46px_rgb(23_22_56/0.5)] backdrop-blur-xl transition-[width] duration-300 lg:flex ${
          collapsed ? "w-[5.25rem]" : "w-[17.5rem]"
        }`}
      >
        <div
          className={`flex h-[4.5rem] shrink-0 items-center ${
            collapsed ? "justify-center px-2" : "justify-between px-5"
          }`}
        >
          <Logo href="/dashboard" showWordmark={!collapsed} />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={collapsed ? "hidden" : "text-muted-foreground"}
          >
            <PanelLeftClose aria-hidden="true" />
          </Button>
        </div>

        {collapsed ? (
          <button
            type="button"
            onClick={toggleSidebar}
            className="text-muted-foreground hover:bg-muted hover:text-foreground mx-auto mb-2 grid size-8 place-items-center rounded-lg transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen aria-hidden="true" className="size-4" />
          </button>
        ) : null}

        <div
          className={`min-h-0 flex-1 scrollbar-none overflow-y-auto ${
            collapsed ? "px-2" : "px-3"
          }`}
        >
          <DashboardNav
            staff={staff}
            admin={admin}
            minor={minor}
            collapsed={collapsed}
          />
        </div>

        {!collapsed ? (
          <div className="px-3 pb-3">
            <TelegramSupportCompact />
          </div>
        ) : null}

        <div
          className={`border-border/70 mt-auto shrink-0 border-t ${
            collapsed ? "p-2" : "p-3"
          }`}
        >
          {collapsed ? (
            <Link
              href="/dashboard/profile"
              className="bg-primary/10 text-primary mx-auto grid size-10 place-items-center rounded-full text-[11px] font-semibold"
              title={user.name}
            >
              {monogram}
            </Link>
          ) : (
            <div className="border-border/70 bg-muted/35 rounded-2xl border p-3">
              <div className="flex items-center gap-2.5">
                <span className="bg-primary/10 text-primary grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold">
                  {monogram}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold">
                    {user.name}
                  </p>
                  <p className="text-muted-foreground truncate text-[10.5px]">
                    {roleLabel}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-8 flex-1 justify-start px-2 text-[11.5px]"
                >
                  <Link href="/dashboard/profile">
                    <UserRound aria-hidden="true" />
                    Profile
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
                >
                  <Link
                    href="/dashboard/settings"
                    aria-label="Account settings"
                  >
                    <Settings aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </aside>

      <div
        className={`flex min-h-dvh flex-col transition-[padding] duration-300 ${
          collapsed ? "lg:pl-[5.25rem]" : "lg:pl-[17.5rem]"
        }`}
      >
        <header className="border-border/75 bg-background/78 sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b px-3 backdrop-blur-xl sm:px-5 lg:px-8">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-card w-[min(90vw,20rem)] p-4">
              <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Move between your study workspace sections.
              </SheetDescription>
              <div className="flex h-full min-h-0 flex-col">
                <div className="border-border/70 flex items-center justify-between border-b pb-4">
                  <Logo href="/dashboard" />
                </div>
                <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto py-4">
                  <DashboardNav
                    staff={staff}
                    admin={admin}
                    minor={minor}
                    orientation="vertical"
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                <div className="border-border/70 border-t py-3">
                  <TelegramSupportCompact />
                </div>
                <div className="border-border/70 border-t pt-4">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary grid size-9 place-items-center rounded-full text-[11px] font-semibold">
                      {monogram}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold">
                        {user.name}
                      </p>
                      <p className="text-muted-foreground truncate text-[10.5px]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <form action={logoutAction} className="mt-3">
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <LogOut aria-hidden="true" />
                      Sign out
                    </Button>
                  </form>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <div className="hidden min-w-0 items-center gap-2 lg:flex">
            <span className="text-muted-foreground/55 font-mono text-[9px] font-semibold tracking-[0.18em] uppercase">
              Workspace
            </span>
            <ChevronRight
              aria-hidden="true"
              className="text-muted-foreground/35 size-3"
            />
            <span className="truncate text-[12.5px] font-medium">
              {currentTitle}
            </span>
          </div>

          <form
            action="/dashboard/universities"
            method="get"
            role="search"
            className="ml-auto hidden w-full max-w-xs items-center gap-2 md:flex"
          >
            <label htmlFor="workspace-search" className="sr-only">
              Search the university catalog
            </label>
            <UniversitySearchInput
              inputId="workspace-search"
              placeholder="Search universities…"
            />
          </form>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="text-muted-foreground md:hidden"
            >
              <Link
                href="/dashboard/universities"
                aria-label="Search universities"
              >
                <Search aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
            >
              <Link href="/dashboard/notifications" aria-label="Notifications">
                <Bell aria-hidden="true" />
              </Link>
            </Button>
            <ThemeToggle />
            <details className="group relative">
              <summary className="border-border/80 bg-card/75 hover:border-primary/25 flex h-9 cursor-pointer list-none items-center gap-2 rounded-xl border pr-2 pl-1.5 transition-colors [&::-webkit-details-marker]:hidden">
                <span className="bg-primary/10 text-primary grid size-6 place-items-center rounded-lg text-[10px] font-semibold">
                  {monogram}
                </span>
                <span className="hidden max-w-24 truncate text-[11.5px] font-medium sm:block">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronLeft
                  aria-hidden="true"
                  className="text-muted-foreground size-3 -rotate-90 transition-transform group-open:rotate-90"
                />
              </summary>
              <div className="border-border bg-popover absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border p-1.5 shadow-[0_24px_60px_-28px_rgb(23_22_56/0.45)]">
                <div className="border-border/70 mb-1 border-b px-2.5 py-2">
                  <p className="truncate text-[12.5px] font-semibold">
                    {user.name}
                  </p>
                  <p className="text-muted-foreground truncate text-[10.5px]">
                    {user.email}
                  </p>
                  <p className="text-primary mt-1 flex items-center gap-1 text-[10px] font-medium">
                    <Check aria-hidden="true" className="size-3" />
                    {roleLabel}
                  </p>
                </div>
                <Link
                  href="/dashboard/profile"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] transition-colors"
                >
                  <UserRound aria-hidden="true" className="size-3.5" />
                  Profile
                </Link>
                <Link
                  href="/dashboard/settings"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] transition-colors"
                >
                  <Settings aria-hidden="true" className="size-3.5" />
                  Settings
                </Link>
                <form
                  action={logoutAction}
                  className="border-border/70 mt-1 border-t pt-1"
                >
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground w-full justify-start px-2.5 text-[12px]"
                  >
                    <LogOut aria-hidden="true" />
                    Sign out
                  </Button>
                </form>
              </div>
            </details>
          </div>
        </header>

        <main className="flex-1 px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[86rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
