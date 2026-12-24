"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { validateBooking, type BookingFieldErrors } from "@/lib/validators";
import type { PackageDetail } from "@/types";

interface BookingFormProps {
  pkg: Pick<PackageDetail, "id" | "name" | "pricePerPerson" | "minGuestCount">;
  user: { role?: string | null } | null;
  sessionPending: boolean;
}

interface CreateBookingResponse {
  success: boolean;
  booking: { id: string; bookingStatus: string };
}

const inputClass =
  "mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:opacity-70";

function formatPrice(minorUnits: number): string {
  return `৳${(minorUnits / 100).toLocaleString("en-US")}`;
}

/**
 * Customer booking request form (§4 Bookings) embedded on the package details
 * page. Submits to `POST /api/bookings`; price and manager are resolved by the
 * backend from the package document, never sent by the browser.
 */
export function BookingForm({ pkg, user, sessionPending }: BookingFormProps) {
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(pkg.minGuestCount));
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [errors, setErrors] = useState<BookingFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (sessionPending) {
    return (
      <div
        role="status"
        aria-label="Checking your account"
        className="rounded-2xl border border-primary/10 bg-cream px-5 py-8"
      >
        <div aria-hidden="true" className="h-4 w-40 animate-pulse rounded bg-primary/10" />
        <div aria-hidden="true" className="mt-3 h-4 w-64 animate-pulse rounded bg-primary/10" />
        <div aria-hidden="true" className="mt-6 h-10 w-full animate-pulse rounded-lg bg-primary/10" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-5 py-8 text-center">
        <p className="font-semibold text-primary">Sign in to book this package</p>
        <p className="mt-1 text-sm text-primary/70">
          Use your CaterPro customer account to submit a booking request.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(`/packages/${pkg.id}`)}`}
          className="mt-4 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
        >
          Sign in to continue
        </Link>
      </div>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-5 py-8 text-center">
        <p className="font-semibold text-primary">Customer account required</p>
        <p className="mt-1 text-sm text-primary/70">
          Only customer accounts can place booking requests. Sign in with a customer account to
          book this package.
        </p>
      </div>
    );
  }

  const guests = Number(guestCount.trim());
  const estimatedTotal =
    guestCount.trim() !== "" && Number.isInteger(guests) && guests >= pkg.minGuestCount
      ? pkg.pricePerPerson * guests
      : null;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    setSuccess(null);

    const fieldErrors = validateBooking({
      eventDate,
      eventType,
      location,
      guestCount,
      specialInstructions,
      minGuestCount: pkg.minGuestCount,
    });
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;

    const parsedGuests = Number(guestCount.trim());
    // Noon local time avoids timezone edge cases for a date-only picker; the
    // backend still validates that the resulting timestamp is in the future.
    const selectedDate = new Date(`${eventDate.trim()}T12:00:00`);

    setSubmitting(true);
    try {
      const result = await apiFetch<CreateBookingResponse>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: pkg.id,
          eventDate: selectedDate.toISOString(),
          eventType: eventType.trim(),
          location: location.trim(),
          guestCount: parsedGuests,
          specialInstructions: specialInstructions.trim(),
        }),
      });

      setSuccess(
        `Your booking request is pending confirmation. Reference: ${result.booking.id}`,
      );
      setEventDate("");
      setEventType("");
      setLocation("");
      setGuestCount(String(pkg.minGuestCount));
      setSpecialInstructions("");
      setErrors({});
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not submit your booking request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-primary/10 bg-white p-5 sm:p-6">
      {success && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900"
        >
          <p className="font-semibold">Booking request submitted</p>
          <p className="mt-1 break-words">{success}</p>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-event-date"
              className="block text-sm font-semibold text-zinc-800"
            >
              Event date <span aria-hidden="true">*</span>
            </label>
            <input
              id="booking-event-date"
              name="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.eventDate)}
              aria-describedby={errors.eventDate ? "booking-event-date-error" : undefined}
              className={inputClass}
            />
            {errors.eventDate && (
              <p id="booking-event-date-error" className="mt-1 text-sm text-red-600">
                {errors.eventDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-guest-count"
              className="block text-sm font-semibold text-zinc-800"
            >
              Guest count <span aria-hidden="true">*</span>
            </label>
            <input
              id="booking-guest-count"
              name="guestCount"
              type="number"
              min={pkg.minGuestCount}
              step={1}
              inputMode="numeric"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.guestCount)}
              aria-describedby={
                errors.guestCount ? "booking-guest-count-error" : "booking-guest-count-hint"
              }
              className={inputClass}
            />
            {errors.guestCount ? (
              <p id="booking-guest-count-error" className="mt-1 text-sm text-red-600">
                {errors.guestCount}
              </p>
            ) : (
              <p id="booking-guest-count-hint" className="mt-1 text-xs text-primary/60">
                Minimum {pkg.minGuestCount} guest{pkg.minGuestCount === 1 ? "" : "s"}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-event-type"
              className="block text-sm font-semibold text-zinc-800"
            >
              Event type <span aria-hidden="true">*</span>
            </label>
            <input
              id="booking-event-type"
              name="eventType"
              type="text"
              maxLength={100}
              placeholder="Wedding, corporate event, birthday..."
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.eventType)}
              aria-describedby={errors.eventType ? "booking-event-type-error" : undefined}
              className={inputClass}
            />
            {errors.eventType && (
              <p id="booking-event-type-error" className="mt-1 text-sm text-red-600">
                {errors.eventType}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-location"
              className="block text-sm font-semibold text-zinc-800"
            >
              Location <span aria-hidden="true">*</span>
            </label>
            <input
              id="booking-location"
              name="location"
              type="text"
              maxLength={200}
              placeholder="Venue name and city"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? "booking-location-error" : undefined}
              className={inputClass}
            />
            {errors.location && (
              <p id="booking-location-error" className="mt-1 text-sm text-red-600">
                {errors.location}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-instructions"
            className="block text-sm font-semibold text-zinc-800"
          >
            Special instructions{" "}
            <span className="font-normal text-zinc-500">(optional)</span>
          </label>
          <textarea
            id="booking-instructions"
            name="specialInstructions"
            rows={3}
            maxLength={1000}
            placeholder="Dietary notes, setup details, or anything the catering team should know."
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            disabled={submitting}
            aria-invalid={Boolean(errors.specialInstructions)}
            aria-describedby={
              errors.specialInstructions ? "booking-instructions-error" : undefined
            }
            className={inputClass}
          />
          {errors.specialInstructions && (
            <p id="booking-instructions-error" className="mt-1 text-sm text-red-600">
              {errors.specialInstructions}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-4 py-3 text-sm">
          <span className="text-primary/70">Estimated total</span>
          <span className="font-semibold text-primary">
            {estimatedTotal !== null
              ? formatPrice(estimatedTotal)
              : `${formatPrice(pkg.pricePerPerson)} / person`}
          </span>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting booking..." : "Submit booking request"}
        </button>
        <p className="text-center text-xs text-primary/60">
          Your request starts as Pending until the catering partner confirms it. Payment is only
          due after the event is completed.
        </p>
      </form>
    </div>
  );
}
