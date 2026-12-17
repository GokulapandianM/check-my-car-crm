"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  ClipboardCheck,
  FileText,
  Users,
  UserCircle,
  CreditCard,
  LogOut,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useNavBadges, type NavBadgeKey } from "@/lib/hooks/useNavBadges";

export interface CRMUser {
  name: string;
  initials: string;
  role: string;
}

interface CRMSidebarProps {
  user: CRMUser;
  onLogout: () => void;
}

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  // Which live count to show (see useNavBadges) — never a hardcoded number.
  badgeKey?: NavBadgeKey;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

// Ported from the source design's own `navConfig()`, with the Insights
// and System groups removed per product decision, and Payouts pulled
// until a real inspector-compensation model exists (no commission/flat-
// rate field anywhere in the backend to build a non-fabricated page on).
// Bookings, Inspectors, Customers, and Payments are wired to the real
// backend; Reports still routes to an honest "coming in a future build"
// placeholder rather than 404ing.
// Exported so CRMTopBar's mobile drawer (Phase J) can render the same
// nav list inside a Sheet — the <768px breakpoint hides this component's
// own <aside> entirely, so mobile needs a second, full-label rendering.
export const NAV_GROUPS: NavGroup[] = [
  { label: "OVERVIEW", items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "OPERATIONS",
    items: [
      { href: "/bookings", label: "Bookings", icon: Calendar, badgeKey: "pendingBookings" },
      { href: "/inspections", label: "Inspections", icon: ClipboardCheck, badgeKey: "inProgressInspections" },
      { href: "/reports", label: "Reports", icon: FileText },
    ],
  },
  {
    label: "PEOPLE",
    items: [
      { href: "/inspectors", label: "Inspectors", icon: Users },
      { href: "/customers", label: "Customers", icon: UserCircle },
    ],
  },
  {
    label: "FINANCE",
    items: [{ href: "/payments", label: "Payments", icon: CreditCard }],
  },
  {
    label: "SYSTEM",
    items: [{ href: "/settings", label: "Settings", icon: Settings }],
  },
];

export const BADGE_TITLES: Record<NavBadgeKey, string> = {
  pendingBookings: "waiting for an inspector",
  inProgressInspections: "in progress",
};

/**
 * Desktop (≥1024px): full 240px sidebar. Tablet (768–1023px): 64px
 * icon-only rail. Mobile (<768px): hidden entirely — same proven 3-tier
 * CSS-only responsive pattern as the customer app's `DashboardSidebar`
 * (no JS viewport state machine, no resize listener, no hydration flash).
 */
export function CRMSidebar({ user, onLogout }: CRMSidebarProps) {
  const pathname = usePathname();
  const badges = useNavBadges();

  return (
    <aside className="sticky top-0 hidden h-screen shrink-0 flex-col bg-charcoal md:flex md:w-16 lg:w-60">
      <div className="flex items-center gap-2.5 px-[18px] pb-3.5 pt-5">
        <div className="flex items-baseline gap-[3px]">
          <span className="hidden font-heading text-xl font-extrabold tracking-[-0.02em] text-white lg:inline">
            Check My Car
          </span>
          <span className="font-heading text-xl font-extrabold text-white lg:hidden">C</span>
          <span className="mb-0.5 inline-block h-[7px] w-[7px] rounded-full bg-primary" />
        </div>
        <span className="hidden rounded border border-[#374151] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.14em] text-muted-foreground lg:inline">
          ADMIN
        </span>
      </div>

      <div
        className={cn(
          "mx-3 mb-2 mt-1 flex items-center gap-2.5 rounded-[10px] bg-white/[0.04] p-2.5",
          "lg:justify-start justify-center"
        )}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#b91c25] text-[13px] font-bold text-white">
          {user.initials}
        </div>
        <div className="hidden min-w-0 lg:block">
          <div className="truncate text-[13px] font-semibold text-white">{user.name}</div>
          <div className="mt-[3px] inline-block rounded px-[7px] py-0.5 text-[9px] font-bold tracking-[0.04em] text-[#FCA5A5]" style={{ background: "rgba(232,51,58,0.15)" }}>
            {user.role.toUpperCase()}
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="hidden px-2.5 pb-1.5 pt-3.5 text-[10px] font-bold tracking-[0.1em] text-muted-foreground lg:block">
              {group.label}
            </div>
            {group.items.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
              const Icon = item.icon;
              const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "my-0.5 flex items-center gap-[11px] rounded-[9px] border-l-[3px] py-[9px] text-[13.5px] font-medium transition-colors",
                    "lg:justify-start lg:px-[11px] justify-center px-0",
                    active
                      ? "border-l-primary bg-primary/[0.15] text-white"
                      : "border-l-transparent text-muted-foreground hover:bg-white/5 hover:text-[#E5E7EB]"
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="hidden flex-1 whitespace-nowrap lg:inline">{item.label}</span>
                  {badge != null && item.badgeKey && (
                    <span
                      title={`${badge} ${BADGE_TITLES[item.badgeKey]}`}
                      className="hidden h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-[5px] text-[10px] font-bold text-white lg:inline-flex"
                    >
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-[#1F2937] px-3 py-2.5">
        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          aria-label="Logout"
          className="flex w-full items-center gap-[11px] rounded-[9px] py-[9px] text-[13.5px] font-semibold text-primary transition-colors hover:bg-primary/10 lg:justify-start lg:px-[11px] justify-center px-0"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span className="hidden lg:inline">Logout</span>
        </button>
      </div>
    </aside>
  );
}
