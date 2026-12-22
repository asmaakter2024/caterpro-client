"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader } from "@/components/shared/Loader";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { UserProfile } from "@/types";

/**
 * Temporary protected landing page for Stage 05: proves the full auth chain
 * (session cookie → Better Auth JWT → `GET /api/auth/me` on the backend) and
 * provides logout. Role-specific dashboards replace this in a later stage.
 */
export default function DashboardPage() {
  const router = useRouter();
  const { isPending } = authClient.useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ success: boolean; user: UserProfile }>("/api/auth/me")
      .then((res) => {
        if (!cancelled) setProfile(res.user);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load your profile");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onLogout() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/login");
    }
  }

  if (isPending || (!profile && !error)) {
    return <Loader label="Loading your dashboard..." />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
            <p className="mt-1 text-sm text-zinc-500">
              You are signed in — role-specific dashboards arrive in the next stage.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            disabled={signingOut}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60"
          >
            {signingOut ? "Logging out..." : "Logout"}
          </button>
        </div>

        {error && (
          <p
            className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        {profile && (
          <dl className="mt-6 divide-y divide-zinc-100 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-zinc-500">Name</dt>
              <dd className="font-medium text-zinc-900">{profile.name}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-zinc-500">Email</dt>
              <dd className="font-medium text-zinc-900">{profile.email}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-zinc-500">Phone</dt>
              <dd className="font-medium text-zinc-900">{profile.phone || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-zinc-500">Role</dt>
              <dd>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                  {profile.role}
                </span>
              </dd>
            </div>
          </dl>
        )}
      </div>
    </main>
  );
}
