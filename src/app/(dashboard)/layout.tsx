"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CRMSidebar, type CRMUser } from "@/components/shared/CRMSidebar";
import { CRMTopBar } from "@/components/shared/CRMTopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/lib/store/authStore";

interface PageMeta {
  title: string;
  breadcrumb: string;
}

const PAGE_META: Record<string, PageMeta> = {
  "/": { title: "Dashboard", breadcrumb: "Home" },
  "/bookings": { title: "Bookings", breadcrumb: "Home / Bookings" },
  "/inspections": { title: "Inspections", breadcrumb: "Home / Inspections" },
  "/reports": { title: "Reports", breadcrumb: "Home / Reports" },
  "/inspectors": { title: "Inspectors", breadcrumb: "Home / Inspectors" },
  "/customers": { title: "Customers", breadcrumb: "Home / Customers" },
  "/payments": { title: "Payments", breadcrumb: "Home / Payments" },
  "/payouts": { title: "Payouts", breadcrumb: "Home / Payouts" },
  "/analytics": { title: "Analytics", breadcrumb: "Home / Analytics" },
  "/city-map": { title: "City Map", breadcrumb: "Home / City Map" },
  "/notifications": { title: "Notifications", breadcrumb: "Home / Notifications" },
  "/settings": { title: "Settings", breadcrumb: "Home / Settings" },
  "/audit-logs": { title: "Audit Logs", breadcrumb: "Home / Audit Logs" },
};

function getPageMeta(pathname: string): PageMeta {
  if (PAGE_META[pathname]) return PAGE_META[pathname];
  const prefix = Object.keys(PAGE_META)
    .filter((p) => p !== "/")
    .find((p) => pathname.startsWith(p));
  return prefix ? PAGE_META[prefix] : PAGE_META["/"];
}

function DashboardShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden h-screen w-16 shrink-0 bg-charcoal md:block lg:w-60" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[60px] items-center border-b border-border bg-white px-5">
          <Skeleton className="h-5 w-28" />
        </div>
        <div className="mx-auto w-full max-w-[1400px] flex-1 space-y-4 p-[22px] lg:p-[26px]">
          <Skeleton className="h-7 w-64" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Protected shell for every `(dashboard)` route — mirrors
 * check-my-car-react's customer-dashboard layout pattern exactly: waits
 * for the persisted auth store to rehydrate (`hasHydrated`) before
 * deciding whether to redirect, so an already-logged-in admin never
 * flash-redirects to /login on page load (localStorage rehydration is
 * asynchronous relative to the first render).
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const admin = useAuthStore((state) => state.admin);
  const logout = useAuthStore((state) => state.logout);
  const [city, setCity] = useState("Chennai");

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (!hasHydrated || !isAuthenticated || !admin) {
    return <DashboardShellSkeleton />;
  }

  const ROLE_LABELS: Record<string, string> = { admin: "Admin", super_admin: "Super Admin" };
  const user: CRMUser = {
    name: admin.name,
    initials: admin.initials,
    role: ROLE_LABELS[admin.role] ?? admin.role,
  };
  const meta = getPageMeta(pathname || "/");

  return (
    <div className="flex min-h-screen bg-background">
      <CRMSidebar user={user} onLogout={handleLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <CRMTopBar
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          user={user}
          onLogout={handleLogout}
          city={city}
          onCityChange={setCity}
          hasUnreadNotifications
        />
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-[22px] lg:p-[26px]">{children}</main>
      </div>
    </div>
  );
}
