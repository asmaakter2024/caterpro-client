"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BookingForm } from "@/components/bookings/BookingForm";
import { SmartImage } from "@/components/shared/SmartImage";
import { ApiRequestError, apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { Category, PackageDetail } from "@/types";

type State =
  | { status: "loading" }
  | { status: "error"; message: string; notFound: boolean }
  | { status: "ready"; pkg: PackageDetail; categoryName: string };

/** §7: amounts are stored in minor units — UI divides by 100 for display. */
function formatPrice(minorUnits: number): string {
  return `৳${(minorUnits / 100).toLocaleString("en-US")}`;
}

/**
 * Public package details (§2): full package info, complete embedded menu
 * (name, description, food category and optional image) and the owning
 * catering partner from `GET /api/packages/:id`.
 */
export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;

  const [state, setState] = useState<State>({ status: "loading" });
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    Promise.all([
      apiFetch<{ success: boolean; package: PackageDetail }>(`/api/packages/${id}`),
      apiFetch<{ success: boolean; categories: Category[] }>("/api/categories"),
    ])
      .then(([pkgRes, catRes]) => {
        if (cancelled) return;
        const category = catRes.categories.find((item) => item.id === pkgRes.package.category);
        setState({
          status: "ready",
          pkg: pkgRes.package,
          categoryName: category?.name ?? "Catering",
        });
        setLoadedId(id);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const notFound = err instanceof ApiRequestError && err.status === 404;
        setState({
          status: "error",
          notFound,
          message: notFound
            ? "This package could not be found or is no longer available."
            : err instanceof Error
              ? err.message
              : "Could not load the package.",
        });
        setLoadedId(id);
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadToken]);

  function retry() {
    setState({ status: "loading" });
    setReloadToken((token) => token + 1);
  }

  // Render the missing-id case and stale results from a previous route id as
  // loading/not-found without calling setState synchronously inside the effect.
  const currentState: State = !id
    ? { status: "error", message: "Package not found.", notFound: true }
    : state.status !== "loading" && loadedId !== id
      ? { status: "loading" }
      : state;

  if (currentState.status === "loading") {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
        <div role="status" aria-label="Loading package details" className="grid gap-6">
          <div aria-hidden="true" className="h-5 w-40 animate-pulse rounded bg-primary/10" />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div aria-hidden="true" className="h-80 animate-pulse rounded-2xl border border-primary/10 bg-cream sm:h-96" />
            <div aria-hidden="true" className="h-80 animate-pulse rounded-2xl border border-primary/10 bg-cream" />
          </div>
        </div>
      </main>
    );
  }

  if (currentState.status === "error") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div role="alert" className="rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
          <p className="text-lg font-semibold text-primary">
            {currentState.notFound ? "Package not found" : "Could not load this package"}
          </p>
          <p className="mt-2 text-sm text-primary/70">{currentState.message}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!currentState.notFound && (
              <button
                type="button"
                onClick={retry}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26]"
              >
                Try again
              </button>
            )}
            <Link
              href="/"
              className="rounded-lg border border-primary/20 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-white"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { pkg, categoryName } = currentState;
  // Booking requests are placed in the booking form below; signed-out guests
  // sign in first and return to this package via the redirect param.
  const bookHref = user
    ? "#booking"
    : `/login?redirect=${encodeURIComponent(`/packages/${id}`)}`;

  return (
    <main className="bg-cream/40">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-primary/60">
          <Link href="/" className="transition-colors hover:text-primary hover:underline">
            Home
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-primary/80">{pkg.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div className="relative h-72 overflow-hidden rounded-2xl border border-primary/10 bg-primary/10 sm:h-96">
            <SmartImage
              src={pkg.image}
              alt={pkg.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
              fallback={
                <span
                  aria-hidden="true"
                  className="flex h-full items-center justify-center text-6xl font-bold text-primary/20"
                >
                  C
                </span>
              }
            />
          </div>

          <div className="rounded-2xl border border-primary/10 bg-white p-6 shadow-sm">
            <span className="inline-block rounded-full bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              {categoryName}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-primary">{pkg.name}</h1>
            <p className="mt-3 text-base leading-relaxed text-primary/70">{pkg.description}</p>

            <dl className="mt-6 grid gap-4 border-t border-primary/10 pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-primary/50">
                  Price per person
                </dt>
                <dd className="mt-1 text-2xl font-bold text-primary">
                  {formatPrice(pkg.pricePerPerson)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-primary/50">
                  Minimum guests
                </dt>
                <dd className="mt-1 text-2xl font-bold text-primary">{pkg.minGuestCount}</dd>
              </div>
            </dl>

            {pkg.additionalInfo && (
              <div className="mt-5 rounded-xl bg-cream px-4 py-3 text-sm leading-relaxed text-primary/80">
                {pkg.additionalInfo}
              </div>
            )}

            {pkg.manager && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-primary/10 px-4 py-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-gold"
                >
                  {pkg.manager.name.trim().slice(0, 1).toUpperCase() || "C"}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary/50">
                    Catering partner
                  </p>
                  <p className="truncate font-semibold text-primary">{pkg.manager.name}</p>
                </div>
              </div>
            )}

            <Link
              href={bookHref}
              className="mt-6 block rounded-lg bg-gold px-5 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
            >
              Book This Package
            </Link>
            <p className="mt-2 text-center text-xs text-primary/60">
              Prices are fixed per person. Payment is only due after the event is completed.
            </p>
          </div>
        </div>

        <section
          id="booking"
          aria-labelledby="booking-heading"
          className="mt-12 scroll-mt-24"
        >
          <div className="rounded-2xl border border-primary/10 bg-cream px-5 py-6 sm:px-6 sm:py-8">
            <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                  Reserve your date
                </p>
                <h2
                  id="booking-heading"
                  className="mt-1 text-2xl font-bold tracking-tight text-primary"
                >
                  Book {pkg.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-primary/70">
                  Share your event details to send a booking request. The catering partner will
                  review and confirm availability.
                </p>
                <dl className="mt-5 grid gap-3 rounded-xl border border-primary/10 bg-white px-4 py-3 text-sm sm:grid-cols-2 lg:grid-cols-1">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-primary/60">Price per person</dt>
                    <dd className="font-semibold text-primary">{formatPrice(pkg.pricePerPerson)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-primary/60">Minimum guests</dt>
                    <dd className="font-semibold text-primary">{pkg.minGuestCount}</dd>
                  </div>
                </dl>
              </div>

              <BookingForm
                key={pkg.id}
                pkg={pkg}
                user={user ?? null}
                sessionPending={sessionPending}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="menu-heading" className="mt-12">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                Included menu
              </p>
              <h2 id="menu-heading" className="mt-1 text-2xl font-bold tracking-tight text-primary">
                What&apos;s included
              </h2>
            </div>
            <p className="text-sm text-primary/60">
              {pkg.menuItems.length} item{pkg.menuItems.length === 1 ? "" : "s"}
            </p>
          </div>

          {pkg.menuItems.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-primary/20 bg-white px-6 py-10 text-center">
              <p className="font-semibold text-primary">Menu details coming soon</p>
              <p className="mt-1 text-sm text-primary/70">
                Contact the catering partner for the full menu.
              </p>
            </div>
          ) : (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pkg.menuItems.map((item, index) => (
                <li
                  key={`${item.id}-${index}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white"
                >
                  <div className="relative h-40 w-full bg-primary/10">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                      fallback={
                        <div
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center bg-cream text-3xl font-bold text-primary/20"
                        >
                          {item.name.trim().slice(0, 1).toUpperCase() || "C"}
                        </div>
                      }
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="w-fit rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-primary">
                      {item.foodCategory}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-primary">{item.name}</h3>
                    {item.description && (
                      <p className="mt-1 text-sm leading-relaxed text-primary/70">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
