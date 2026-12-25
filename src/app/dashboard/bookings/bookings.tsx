"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus, Payment, PaymentStatus } from "@/types";

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  PREPARATION: "bg-purple-100 text-purple-800",
  IN_PROGRESS: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-zinc-200 text-zinc-700",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-zinc-200 text-zinc-700",
};

interface CheckoutResponse {
  success: boolean;
  payment: { transactionId: string; status: PaymentStatus };
  checkoutUrl: string;
}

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

function formatPaymentDate(value: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatStatus(status: BookingStatus | PaymentStatus): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Customer "My Bookings" dashboard page (§10): lists only the signed-in
 * customer's own booking requests from `GET /api/bookings` and payment
 * attempts from `GET /api/payments/me` (ownership is enforced by the API).
 * Completed bookings without a PAID payment offer Pay Now through
 * `POST /api/payments/checkout`. Includes loading, error/retry and empty states.
 */
export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setListError(null);
    setActionError(null);
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiFetch<{ success: boolean; bookings: Booking[] }>("/api/bookings"),
      apiFetch<{ success: boolean; payments: Payment[] }>("/api/payments/me"),
    ])
      .then(([bookingsRes, paymentsRes]) => {
        if (!cancelled) {
          setBookings(bookingsRes.bookings);
          setPayments(paymentsRes.payments);
          setListError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(
            err instanceof Error
              ? err.message
              : "Failed to load your bookings and payments",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  async function startCheckout(bookingId: string) {
    setPayingBookingId(bookingId);
    setActionError(null);
    try {
      const res = await apiFetch<CheckoutResponse>("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      });
      window.location.href = res.checkoutUrl;
    } catch (err: unknown) {
      setPayingBookingId(null);
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to start checkout. Please try again.",
      );
    }
  }

  const paidBookingIds = new Set(
    payments
      .filter((payment) => payment.status === "PAID")
      .map((payment) => payment.booking),
  );
  const bookingNames = new Map(
    bookings.map((booking) => [
      booking.id,
      booking.packageName || "Catering package",
    ]),
  );

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">My Bookings</h1>
          <p className="mt-1 text-sm text-zinc-700">
            Track your catering booking requests and complete payment after
            your event.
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
            aria-label="Loading your bookings and payments"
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
            <p className="font-semibold text-red-800">
              Could not load your bookings and payments
            </p>
            <p className="mt-1 text-sm text-red-700">{listError}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 rounded-lg border border-red-300 bg-white px-5 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {actionError && (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {actionError}
              </p>
            )}

            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
                <p className="font-semibold text-primary">No bookings yet</p>
                <p className="mt-1 text-sm text-primary/70">
                  When you request a catering package, your bookings will
                  appear here.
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
                {bookings.map((booking) => {
                  const canPay =
                    booking.bookingStatus === "COMPLETED" &&
                    !paidBookingIds.has(booking.id);
                  const isPaying = payingBookingId === booking.id;
                  return (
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
                            STATUS_STYLES[booking.bookingStatus] ??
                            "bg-zinc-100 text-zinc-700"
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

                      {canPay && (
                        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-4">
                          <button
                            type="button"
                            onClick={() => void startCheckout(booking.id)}
                            disabled={payingBookingId !== null}
                            aria-busy={isPaying}
                            className="rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isPaying ? "Redirecting…" : "Pay Now"}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <section className="mt-10" aria-labelledby="payment-history-heading">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="payment-history-heading"
                    className="text-xl font-bold text-primary"
                  >
                    Payment History
                  </h2>
                  <p className="mt-1 text-sm text-zinc-700">
                    All payment attempts for your bookings, newest first.
                  </p>
                </div>
                {payments.length > 0 && (
                  <p className="text-sm font-medium text-zinc-600">
                    {payments.length} payment
                    {payments.length === 1 ? "" : "s"}
                  </p>
                )}
              </div>

              {payments.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-8 text-center">
                  <p className="font-semibold text-primary">No payments yet</p>
                  <p className="mt-1 text-sm text-primary/70">
                    When a booking is completed, Pay Now will let you start a
                    secure checkout. Your payment attempts will appear here.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-base font-semibold text-primary">
                            {bookingNames.get(payment.booking) ||
                              "Catering booking"}
                          </p>
                          <p className="mt-1 break-all text-xs text-zinc-500">
                            Booking #{payment.booking}
                          </p>
                        </div>
                        <span
                          className={`inline-flex w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            PAYMENT_STATUS_STYLES[payment.status] ??
                            "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {formatStatus(payment.status)}
                        </span>
                      </div>

                      <dl className="mt-4 grid gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                            Amount
                          </dt>
                          <dd className="mt-1 text-sm font-semibold text-primary">
                            {formatPrice(payment.amount)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                            Date
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-zinc-900">
                            {formatPaymentDate(payment.createdAt)}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
