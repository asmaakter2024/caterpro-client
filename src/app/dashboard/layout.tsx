"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loader } from "@/components/shared/Loader";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { authClient } from "@/lib/auth";

/**
 * Guards every route under `/dashboard` (§5.3, Challenge 2).
 *
 * The Better Auth session lives in an httpOnly cookie, so it survives page
 * reloads — a signed-in user is never bounced to the login page on refresh.
 * Signed-out visitors are sent to /login with a `redirect` back here.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !data) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, data, pathname, router]);

  if (isPending || !data) return <Loader label="Checking your session..." />;

  // Signed in → dashboard chrome (sidebar + header) around the routed page.
  return <DashboardShell>{children}</DashboardShell>;
}
