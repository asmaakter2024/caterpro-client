"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  PREPARATION: "bg-purple-100 text-purple-800",
  IN_PROGRESS: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-zinc-200 text-zinc-700",
};

/** §7: totalAmount is stored in BDT (Taka) — display directly as ৳. */
function formatPrice(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

function formatEventDate(value: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatStatus(status: BookingStatus): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Customer "My Bookings" dashboard page (§10): lists only the signed-in
 * customer's own booking requests from `GET /api/bookings` (ownership is
 * enforced by the API). Includes loading, error/retry and empty states.
 */
export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setListError(null);
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ success: boolean; bookings: Booking[] }>("/api/bookings")
      .then((res) => {
        if (!cancelled) {
          setBookings(res.bookings);
          setListError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(err instanceof Error ? err.message : "Failed to load your bookings");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">My Bookings</h1>
          <p className="mt-1 text-sm text-zinc-700">
            Track the catering booking requests you have submitted.
          </p>
        </div>
        {!loading && !listError && bookings.length > 0 && (
          <p className="text-sm font-medium text-zinc-600">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"}
          </p>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div
            role="status"
            aria-label="Loading your bookings"
            className="grid gap-3"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : listError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center"
          >
            <p className="font-semibold text-red-800">Could not load your bookings</p>
            <p className="mt-1 text-sm text-red-700">{listError}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No bookings yet</p>
            <p className="mt-1 text-sm text-primary/70">
              When you request a catering package, your bookings will appear here.
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
            >
              Browse packages
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3">
            {bookings.map((booking) => (
              <li
                key={booking.id}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-primary">
                      {booking.packageName || "Catering package"}
                    </p>
                    <p className="mt-1 break-all text-xs text-zinc-500">
                      Booking #{booking.id}
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      STATUS_STYLES[booking.bookingStatus] ?? "bg-zinc-100 text-zinc-700"
                    }`}
                  >
                    {formatStatus(booking.bookingStatus)}
                  </span>
                </div>

                <dl className="mt-4 grid gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                      Event date
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-zinc-900">
                      {formatEventDate(booking.eventDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                      Guests
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-zinc-900">
                      {booking.guestCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                      Total amount
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-primary">
                      {formatPrice(booking.totalAmount)}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
