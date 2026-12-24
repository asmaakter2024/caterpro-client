"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { PackageCard } from "@/components/packages/PackageCard";
import type { PackageListResponse, PackageSummary } from "@/types";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; packages: PackageSummary[] };

/** Homepage section: up to 6 packages from `GET /api/packages` (real data only). */
export function FeaturedPackages() {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(() => {
    setState({ status: "loading" });
    apiFetch<PackageListResponse>("/api/packages?limit=6")
      .then((data) => setState({ status: "ready", packages: data.packages }))
      .catch((error: unknown) =>
        setState({
          status: "error",
          message: error instanceof Error ? error.message : "Could not load packages.",
        }),
      );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section aria-labelledby="featured-heading" className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading + subtitle + View All link */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              Hand-picked for you
            </p>
            <h2
              id="featured-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-primary"
            >
              Featured Packages
            </h2>
            <p className="mt-2 max-w-xl text-primary/70">
              A taste of our most loved menus — crafted fresh for gatherings
              of every size.
            </p>
          </div>
          <Link
            href="/packages"
            className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline sm:pb-1"
          >
            View All Packages →
          </Link>
        </div>

        {/* States */}
        {state.status === "loading" && (
          <div
            role="status"
            aria-label="Loading featured packages"
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="h-72 animate-pulse rounded-2xl border border-primary/10 bg-cream"
              />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div
            role="alert"
            className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center"
          >
            <p className="font-semibold text-red-700">{state.message}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 rounded-lg border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {state.status === "ready" && state.packages.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No packages available yet</p>
            <p className="mt-1 text-sm text-primary/70">
              New menus are added regularly — check back soon.
            </p>
          </div>
        )}

        {state.status === "ready" && state.packages.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
