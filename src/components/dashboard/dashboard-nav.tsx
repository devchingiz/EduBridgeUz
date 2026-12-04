"use client";

import {
  Bell,
  Bookmark,
  CalendarDays,
  ClipboardCheck,
  Columns3,
  Compass,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LibraryBig,
  NotebookPen,
  Settings,
  ShieldCheck,
  ShieldEllipsis,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

export function DashboardNav({
  staff,
  admin = false,
  minor,
  orientation = "vertical",
  collapsed = false,
  onNavigate,
}: {
  staff: boolean;
  admin?: boolean;
  minor: boolean;
  orientation?: "vertical" | "horizontal";
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const groups: NavGroup[] = [
    {
      label: "Study",
      items: [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
          exact: true,
        },
        {
          href: "/dashboard/universities",
          label: "Discover Universities",
          icon: Compass,
        },
        {
          href: "/dashboard/scholarships",
          label: "Explore Scholarships",
          icon: Wallet,
        },
        {
          href: "/dashboard/applications",
          label: "My Applications",
          icon: FileCheck2,
        },
        {
          href: "/dashboard/advisor",
          label: "AI Advisor",
          icon: Sparkles,
        },
        {
          href: "/dashboard/favorites",
          label: "Saved Universities",
          icon: Bookmark,
        },
        {
          href: "/dashboard/resources",
          label: "Resources",
          icon: LibraryBig,
        },
      ],
    },
    {
      label: "Workspace",
      items: [
        { href: "/dashboard/documents", label: "Documents", icon: FileText },
        { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
        {
          href: "/dashboard/notifications",
          label: "Notifications",
          icon: Bell,
        },
        { href: "/dashboard/comparison", label: "Compare", icon: Columns3 },
        { href: "/dashboard/notes", label: "Study notes", icon: NotebookPen },
        ...(minor
          ? [
              {
                href: "/dashboard/guardian-consent",
                label: "Guardian consent",
                icon: ShieldCheck,
              },
            ]
          : []),
      ],
    },
    {
      label: "Account",
      items: [
        { href: "/dashboard/profile", label: "Profile", icon: UserRound },
        { href: "/dashboard/settings", label: "Settings", icon: Settings },
      ],
    },
    ...(staff || admin
      ? [
          {
            label: "Team",
            items: [
              ...(staff
                ? [
                    {
                      href: "/dashboard/review",
                      label: "Review queue",
                      icon: ClipboardCheck,
                    },
                  ]
                : []),
              ...(admin
                ? [
                    {
                      href: "/admin",
                      label: "Admin panel",
                      icon: ShieldEllipsis,
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
  ];

  const horizontal = orientation === "horizontal";

  return (
    <nav
      aria-label="Dashboard"
      className={cn(
        horizontal
          ? "flex scrollbar-none items-center gap-1 overflow-x-auto"
          : "flex flex-col gap-5",
      )}
    >
      {groups.map((group) => (
        <div key={group.label} className={cn(horizontal && "contents")}>
          {horizontal ? (
            <span className="sr-only">{group.label}</span>
          ) : (
            <p
              className={cn(
                "text-muted-foreground/55 mb-1.5 px-3 font-mono text-[9px] font-semibold tracking-[0.2em] uppercase transition-opacity",
                collapsed && "sr-only",
              )}
            >
              {group.label}
            </p>
          )}
          <div
            className={cn(horizontal ? "contents" : "flex flex-col gap-0.5")}
          >
            {group.items.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(
                    "group relative inline-flex items-center rounded-xl text-[12.5px] font-medium whitespace-nowrap transition-all duration-200",
                    horizontal ? "h-9 shrink-0 px-3" : "h-10 px-3",
                    collapsed && !horizontal ? "justify-center px-0" : "gap-3",
                    active
                      ? "sidebar-active text-primary"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="bg-primary absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full"
                    />
                  ) : null}
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-[17px] shrink-0 transition-transform duration-200 group-hover:scale-105",
                      active ? "text-primary" : "text-muted-foreground/80",
                    )}
                  />
                  {collapsed && !horizontal ? (
                    <span className="sr-only">{item.label}</span>
                  ) : (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
