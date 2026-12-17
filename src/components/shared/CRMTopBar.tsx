"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Plus, Search, Settings, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";
import { BADGE_TITLES, NAV_GROUPS, type CRMUser } from "./CRMSidebar";
import { useNavBadges } from "@/lib/hooks/useNavBadges";

export interface CRMTopBarProps {
  title: string;
  breadcrumb: string;
  user: CRMUser;
  onLogout: () => void;
  city: string;
  onCityChange: (city: string) => void;
  hasUnreadNotifications?: boolean;
}

// Launch city only — the backend still has the full multi-city master
// data (vehicle/brand/model seeds aren't city-scoped, and other cities'
// rows aren't deleted), this is just the operating scope for now.
const CITIES = ["Chennai"];

const QUICK_ACTIONS = [
  { label: "New Booking", href: "/bookings" },
  { label: "New Inspector", href: "/inspectors/new" },
];

/**
 * Search shortcuts (`/` and ⌘K/Ctrl+K) are wired as real keyboard
 * handlers, not decorative hints — neither exists in source at all, both
 * are explicit, concrete asks. The listener only touches a ref and has an
 * empty dependency array, so it mounts once and never needs to worry
 * about the class of stale-closure/re-subscription bug that caused the
 * booking flow's infinite loop.
 */
export function CRMTopBar({
  title,
  breadcrumb,
  user,
  onLogout,
  city,
  onCityChange,
  hasUnreadNotifications = false,
}: CRMTopBarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const badges = useNavBadges();

  // Bookings' own search already matches booking ID, customer name/phone,
  // and vehicle registration — the richest real search target this app
  // has — so Enter here hands off to it rather than this box silently
  // swallowing whatever was typed.
  function handleSearchSubmit() {
    const query = search.trim();
    if (!query) return;
    router.push(`/bookings?search=${encodeURIComponent(query)}`);
    setSearch("");
    searchRef.current?.blur();
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 border-b border-border bg-white px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setMobileNavOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-white text-foreground transition-colors hover:bg-gray-50 md:hidden"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <SheetContent side="left" className="flex w-72 flex-col gap-0 bg-charcoal p-0 text-white">
            {/* Radix requires a Title descendant on Dialog content for a11y — this
                drawer already has a visible "Check My Car ADMIN" header, so the title is
                screen-reader-only rather than duplicated visually. */}
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <div className="flex items-center gap-2.5 px-[18px] pb-3.5 pt-5">
              <div className="flex items-baseline gap-[3px]">
                <span className="font-heading text-xl font-extrabold tracking-[-0.02em] text-white">
                  Check My Car
                </span>
                <span className="mb-0.5 inline-block h-[7px] w-[7px] rounded-full bg-primary" />
              </div>
              <span className="rounded border border-[#374151] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.14em] text-muted-foreground">
                ADMIN
              </span>
            </div>

            <div className="mx-3 mb-2 mt-1 flex items-center gap-2.5 rounded-[10px] bg-white/[0.04] p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#b91c25] text-[13px] font-bold text-white">
                {user.initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-white">{user.name}</div>
                <div
                  className="mt-[3px] inline-block rounded px-[7px] py-0.5 text-[9px] font-bold tracking-[0.04em] text-[#FCA5A5]"
                  style={{ background: "rgba(232,51,58,0.15)" }}
                >
                  {user.role.toUpperCase()}
                </div>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-2">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <div className="px-2.5 pb-1.5 pt-3.5 text-[10px] font-bold tracking-[0.1em] text-muted-foreground">
                    {group.label}
                  </div>
                  {group.items.map((item) => {
                    const active =
                      pathname === item.href || (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
                    const Icon = item.icon;
                    const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileNavOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "my-0.5 flex items-center gap-[11px] rounded-[9px] border-l-[3px] px-[11px] py-[9px] text-[13.5px] font-medium transition-colors",
                          active
                            ? "border-l-primary bg-primary/[0.15] text-white"
                            : "border-l-transparent text-muted-foreground hover:bg-white/5 hover:text-[#E5E7EB]"
                        )}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        <span className="flex-1 whitespace-nowrap">{item.label}</span>
                        {badge != null && item.badgeKey && (
                          <span
                            title={`${badge} ${BADGE_TITLES[item.badgeKey]}`}
                            className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-[5px] text-[10px] font-bold text-white"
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
                onClick={() => {
                  setMobileNavOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-[11px] rounded-[9px] px-[11px] py-[9px] text-[13.5px] font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" />
                Logout
              </button>
            </div>
          </SheetContent>
        </Sheet>

        <div className="min-w-0">
          <div className="font-heading text-[17px] font-bold leading-tight text-foreground">{title}</div>
          <div className="mt-0.5 text-[11.5px] text-muted-foreground">{breadcrumb}</div>
        </div>
      </div>

      <div className="relative mx-6 hidden max-w-[440px] flex-1 lg:block">
        <Search className="pointer-events-none absolute left-[13px] top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={searchRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
          placeholder="Search bookings by ID, customer, phone, or registration…"
          className="h-10 w-full rounded-[10px] border border-border bg-gray-50 pl-[38px] pr-16 font-sans text-[13.5px] text-foreground outline-none transition-colors focus:border-primary focus:bg-white"
        />
        <kbd className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 rounded border border-border bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="flex items-center gap-2">
        <Select value={city} onValueChange={onCityChange}>
          <SelectTrigger className="hidden h-10 w-[130px] rounded-[10px] text-[13px] sm:flex">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Quick actions"
              className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-white text-foreground transition-colors hover:bg-gray-50"
            >
              <Plus className="h-[18px] w-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {QUICK_ACTIONS.map((action) => (
              <DropdownMenuItem key={action.href} asChild>
                <Link href={action.href}>{action.label}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-white text-[#374151] transition-colors hover:bg-gray-50"
            >
              <Bell className="h-[18px] w-[18px]" />
              {hasUnreadNotifications && (
                <span className="absolute right-[9px] top-2 h-2 w-2 rounded-full border-[1.5px] border-white bg-primary" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <p className="px-2 py-3 text-center text-[13px] text-muted-foreground">You&apos;re all caught up.</p>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Account menu" className="rounded-full">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-gradient-to-br from-primary to-[#b91c25] text-[13px] font-bold text-white">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <div className="truncate text-sm font-semibold text-foreground">{user.name}</div>
              <div className="truncate text-xs text-muted-foreground">{user.role}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer">
                <UserIcon className="h-4 w-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer">
                <Settings className="h-4 w-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout} className="cursor-pointer text-primary">
              <LogOut className="h-4 w-4" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
