"use client";

import { useEffect, useState } from "react";
import { PackageCard } from "@/components/packages/PackageCard";
import { apiFetch } from "@/lib/api";
import type { PackageListResponse, PackageSummary } from "@/types";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; packages: PackageSummary[] };

const PAGE_LIMIT = 50;

/**
 * Fetches every published package via the existing public API. The API caps
 * `limit` at 50, so subsequent pages are requested internally until all
 * results are collected (no pagination UI is exposed).
 */
async function fetchAllPublishedPackages(): Promise<PackageSummary[]> {
  const firstPage = await apiFetch<PackageListResponse>(
    `/api/packages?limit=${PAGE_LIMIT}&page=1`,
  );
  const packages = [...firstPage.packages];
  const totalPages = firstPage.pagination.totalPages;

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await apiFetch<PackageListResponse>(
      `/api/packages?limit=${PAGE_LIMIT}&page=${page}`,
    );
    packages.push(...nextPage.packages);
  }

  return packages;
}

/** Public All Packages page: every published package rendered as a PackageCard. */
export default function PackagesListPage() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchAllPublishedPackages()
      .then((packages) => {
        if (!cancelled) setState({ status: "ready", packages });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Could not load packages.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function retry() {
    setState({ status: "loading" });
    setReloadToken((token) => token + 1);
  }

  return (
    <main className="flex-1">
      {/* Page heading */}
      <section className="border-b border-primary/10 bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
            Explore the menu
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            All Catering Packages
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-primary/70">
            Discover every published catering package crafted for weddings,
            corporate events, and celebrations of every size.
          </p>
        </div>
      </section>

      <section aria-labelledby="all-packages-heading" className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="all-packages-heading"
              className="text-2xl font-bold tracking-tight text-primary"
            >
              Available packages
            </h2>
            {state.status === "ready" && state.packages.length > 0 && (
              <p className="text-sm font-medium text-primary/70">
                {state.packages.length} package{state.packages.length === 1 ? "" : "s"} available
              </p>
            )}
          </div>

          {state.status === "loading" && (
            <div
              role="status"
              aria-label="Loading packages"
              className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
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
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center"
            >
              <p className="font-semibold text-red-800">{state.message}</p>
              <p className="mt-1 text-sm text-red-700">
                Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 rounded-lg border border-red-300 px-5 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
              >
                Try again
              </button>
            </div>
          )}

          {state.status === "ready" && state.packages.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
              <p className="font-semibold text-primary">No packages available yet</p>
              <p className="mt-1 text-sm text-primary/70">
                New menus are added regularly — check back soon.
              </p>
            </div>
          )}

          {state.status === "ready" && state.packages.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {state.packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
