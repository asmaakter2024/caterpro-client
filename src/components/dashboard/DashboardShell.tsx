"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth";

/** Manager dashboard navigation (§10 — role pages arrive with their stages). */
const NAV_ITEMS: {
  href: string;
  label: string;
  managerHref?: string;
  adminOnly?: boolean;
}[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/categories", label: "Categories" },
  { href: "/dashboard/packages", label: "My Packages" },
  {
    href: "/dashboard/bookings",
    managerHref: "/dashboard/manager/bookings",
    label: "Bookings",
  },
  { href: "/dashboard/managers", label: "Managers", adminOnly: true },
  { href: "/dashboard/profile", label: "Profile" },
];

function initialsOf(name: string | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts.slice(0, 2).map((part) => part[0]!.toUpperCase()).join("");
}

/**
 * Dashboard chrome: dark-green sidebar (desktop) / drawer (mobile),
 * header with user info + logout (Better Auth client). The public Navbar
 * already hides itself on `/dashboard` (see shared/Navbar.tsx).
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = authClient.useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = data?.user;
  const role = user?.role;
  // "Managers" is visible to admins only (§5.3 — admin account management).
  // Managers get their own assigned-bookings page under /dashboard/manager.
  const navItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "ADMIN",
  ).map((item) => ({
    ...item,
    href: role === "CATERING_MANAGER" && item.managerHref ? item.managerHref : item.href,
  }));

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(`${href}/`);

  async function onLogout() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/login");
    }
  }

  const brand = (
    <Link
      href="/"
      className="flex items-center gap-2.5 px-4 py-5"
      aria-label="CaterPro home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-lg font-bold text-primary">
        C
      </span>
      <span className="text-xl font-bold tracking-tight text-cream">CaterPro</span>
    </Link>
  );

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-col gap-1 px-3 pb-4">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setDrawerOpen(false)}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive(item.href)
              ? "bg-gold text-primary"
              : "text-cream/80 hover:bg-cream/10 hover:text-cream"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-primary lg:flex">
        {brand}
        {nav}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            id="dashboard-drawer"
            className="absolute inset-y-0 left-0 flex w-64 flex-col bg-primary"
          >
            <div className="flex items-center justify-between">
              {brand}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="mr-3 rounded-lg p-2 text-cream transition-colors hover:bg-cream/10"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      {/* Content column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-primary/10 bg-cream px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="dashboard-drawer"
            className="rounded-lg p-2 text-primary transition-colors hover:bg-primary/5 lg:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-primary">{user?.name ?? "…"}</p>
              <p className="text-xs text-primary/60">{user?.role ?? "Signed in"}</p>
            </div>
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-gold"
            >
              {initialsOf(user?.name)}
            </span>
            <button
              type="button"
              onClick={onLogout}
              disabled={signingOut}
              className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35] disabled:opacity-60"
            >
              {signingOut ? "Logging out…" : "Logout"}
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
