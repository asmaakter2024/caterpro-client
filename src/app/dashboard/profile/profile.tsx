"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Loader } from "@/components/shared/Loader";
import { SmartImage } from "@/components/shared/SmartImage";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { UserProfile } from "@/types";

interface ProfileForm {
  name: string;
  phone: string;
  address: string;
  image: string;
}

interface BusinessForm {
  businessName: string;
  businessDescription: string;
  businessPhone: string;
  businessAddress: string;
  businessImage: string;
}

const emptyProfileForm: ProfileForm = {
  name: "",
  phone: "",
  address: "",
  image: "",
};

const emptyBusinessForm: BusinessForm = {
  businessName: "",
  businessDescription: "",
  businessPhone: "",
  businessAddress: "",
  businessImage: "",
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-primary focus:ring-2 focus:ring-primary/15";

const readOnlyInputClass =
  "mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-600 outline-none";

function profileFormFrom(profile: UserProfile): ProfileForm {
  return {
    name: profile.name,
    phone: profile.phone,
    address: profile.address,
    image: profile.image ?? "",
  };
}

function businessFormFrom(profile: UserProfile): BusinessForm {
  return {
    businessName: profile.businessName,
    businessDescription: profile.businessDescription,
    businessPhone: profile.businessPhone,
    businessAddress: profile.businessAddress,
    businessImage: profile.businessImage,
  };
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/**
 * Role-aware profile settings (§4).
 *
 * - Any authenticated user can view their identity fields and update name,
 *   phone, address and profile image via `PATCH /api/users/me`.
 * - CATERING_MANAGER users additionally manage their business profile via
 *   `PATCH /api/users/me/business`.
 * - Email, role and account status are read-only: the backend never accepts
 *   them from profile update payloads.
 */
export default function ProfilePage() {
  const { refetch } = authClient.useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [profileForm, setProfileForm] = useState<ProfileForm>(emptyProfileForm);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const [businessForm, setBusinessForm] =
    useState<BusinessForm>(emptyBusinessForm);
  const [businessSaving, setBusinessSaving] = useState(false);
  const [businessError, setBusinessError] = useState<string | null>(null);
  const [businessNotice, setBusinessNotice] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ success: boolean; user: UserProfile }>("/api/auth/me")
      .then((res) => {
        if (cancelled) return;
        setProfile(res.user);
        setProfileForm(profileFormFrom(res.user));
        setBusinessForm(businessFormFrom(res.user));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : "Failed to load your profile",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  async function onProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError(null);
    setProfileNotice(null);

    try {
      const res = await apiFetch<{ success: boolean; user: UserProfile }>(
        "/api/users/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: profileForm.name,
            phone: profileForm.phone,
            address: profileForm.address,
            image: profileForm.image,
          }),
        },
      );
      setProfile(res.user);
      setProfileForm(profileFormFrom(res.user));
      setProfileNotice("Your profile has been updated.");
      await refetch().catch(() => undefined);
    } catch (err: unknown) {
      setProfileError(
        err instanceof Error ? err.message : "Could not update your profile",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function onBusinessSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusinessSaving(true);
    setBusinessError(null);
    setBusinessNotice(null);

    try {
      const res = await apiFetch<{ success: boolean; user: UserProfile }>(
        "/api/users/me/business",
        {
          method: "PATCH",
          body: JSON.stringify({
            businessName: businessForm.businessName,
            businessDescription: businessForm.businessDescription,
            businessPhone: businessForm.businessPhone,
            businessAddress: businessForm.businessAddress,
            businessImage: businessForm.businessImage,
          }),
        },
      );
      setProfile(res.user);
      setBusinessForm(businessFormFrom(res.user));
      setBusinessNotice("Your business profile has been updated.");
    } catch (err: unknown) {
      setBusinessError(
        err instanceof Error
          ? err.message
          : "Could not update your business profile",
      );
    } finally {
      setBusinessSaving(false);
    }
  }

  const isManager = profile?.role === "CATERING_MANAGER";
  const profileImagePreview = profileForm.image.trim();
  const businessImagePreview = businessForm.businessImage.trim();

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold text-primary">Profile</h1>
      <p className="mt-1 text-sm text-primary/70">
        View your account details and keep your contact information up to date.
      </p>

      {loading && !profile ? (
        <Loader label="Loading your profile..." />
      ) : !profile ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          <p className="font-semibold">Could not load your profile</p>
          <p className="mt-1">{loadError ?? "Something went wrong."}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* Read-only account overview */}
          <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-cream">
                <SmartImage
                  src={profile.image}
                  alt={`${profile.name}'s profile image`}
                  fill
                  sizes="96px"
                  className="object-cover"
                  fallback={
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center bg-cream text-xl font-bold text-primary"
                    >
                      {initialsOf(profile.name)}
                    </div>
                  }
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-zinc-900">
                  {profile.name}
                </h2>
                <p className="mt-1 break-all text-sm text-zinc-600">
                  {profile.email}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                  {profile.role}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-zinc-100 pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-zinc-500">Name</dt>
                <dd className="mt-1 font-medium text-zinc-900">
                  {profile.name || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Email (read-only)</dt>
                <dd className="mt-1 break-all font-medium text-zinc-900">
                  {profile.email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Phone</dt>
                <dd className="mt-1 font-medium text-zinc-900">
                  {profile.phone || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Address</dt>
                <dd className="mt-1 whitespace-pre-line font-medium text-zinc-900">
                  {profile.address || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Role (read-only)</dt>
                <dd className="mt-1 font-medium text-zinc-900">
                  {profile.role}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Profile image</dt>
                <dd className="mt-1 break-all font-medium text-zinc-900">
                  {profile.image ? "Image set" : "No image set"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Personal profile edit form */}
          <form
            onSubmit={onProfileSubmit}
            className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-primary">
              Personal information
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Update your name, contact details and profile image.
            </p>

            {profileNotice && (
              <p
                role="status"
                className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
              >
                {profileNotice}
              </p>
            )}
            {profileError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {profileError}
              </p>
            )}

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-zinc-800">
                Name <span aria-hidden="true">*</span>
                <input
                  required
                  maxLength={80}
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  disabled={profileSaving}
                  className={inputClass}
                  placeholder="Your full name"
                />
              </label>

              <label className="block text-sm font-semibold text-zinc-800">
                Email
                <input
                  readOnly
                  value={profile.email}
                  className={readOnlyInputClass}
                  aria-describedby="profile-email-hint"
                />
                <span
                  id="profile-email-hint"
                  className="mt-1 block text-xs font-normal text-zinc-500"
                >
                  Email cannot be changed here.
                </span>
              </label>

              <label className="block text-sm font-semibold text-zinc-800">
                Phone
                <input
                  type="tel"
                  maxLength={40}
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  disabled={profileSaving}
                  className={inputClass}
                  placeholder="+1 555 0100"
                />
              </label>

              <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
                Address
                <textarea
                  rows={3}
                  maxLength={500}
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, address: e.target.value })
                  }
                  disabled={profileSaving}
                  className={inputClass}
                  placeholder="Street, city, region, postal code"
                />
              </label>
            </div>

            <fieldset className="mt-6 border-t border-zinc-200 pt-5">
              <legend className="text-sm font-semibold text-zinc-800">
                Profile image
              </legend>
              <p className="mt-1 text-sm text-zinc-600">
                Paste a direct image URL. Leave blank to remove your profile
                image.
              </p>

              <label className="mt-3 block text-sm font-semibold text-zinc-800">
                Image URL
                <input
                  type="text"
                  inputMode="url"
                  maxLength={1000}
                  value={profileForm.image}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, image: e.target.value })
                  }
                  disabled={profileSaving}
                  className={inputClass}
                  placeholder="https://example.com/photo.jpg"
                />
              </label>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-cream">
                  <SmartImage
                    src={profileImagePreview}
                    alt="Profile image preview"
                    fill
                    sizes="96px"
                    className="object-cover"
                    fallback={
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-cream text-lg font-bold text-primary"
                      >
                        {initialsOf(profileForm.name)}
                      </div>
                    }
                  />
                </div>
                <p className="text-sm text-zinc-600">
                  {profileImagePreview
                    ? "Image preview"
                    : "No profile image preview. Your initials will be shown instead."}
                </p>
              </div>
            </fieldset>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-200 pt-5">
              <button
                type="submit"
                disabled={profileSaving}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
              >
                {profileSaving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>

          {/* Manager-only business profile */}
          {isManager && (
            <form
              onSubmit={onBusinessSubmit}
              className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-primary">
                  Business profile
                </h2>
                <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-primary">
                  CATERING_MANAGER
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-600">
                Share your catering business details with customers.
              </p>

              {businessNotice && (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
                >
                  {businessNotice}
                </p>
              )}
              {businessError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {businessError}
                </p>
              )}

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-zinc-800">
                  Business name
                  <input
                    maxLength={120}
                    value={businessForm.businessName}
                    onChange={(e) =>
                      setBusinessForm({
                        ...businessForm,
                        businessName: e.target.value,
                      })
                    }
                    disabled={businessSaving}
                    className={inputClass}
                    placeholder="Your catering business name"
                  />
                </label>

                <label className="block text-sm font-semibold text-zinc-800">
                  Business phone
                  <input
                    type="tel"
                    maxLength={40}
                    value={businessForm.businessPhone}
                    onChange={(e) =>
                      setBusinessForm({
                        ...businessForm,
                        businessPhone: e.target.value,
                      })
                    }
                    disabled={businessSaving}
                    className={inputClass}
                    placeholder="+1 555 0100"
                  />
                </label>

                <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
                  Business description
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={businessForm.businessDescription}
                    onChange={(e) =>
                      setBusinessForm({
                        ...businessForm,
                        businessDescription: e.target.value,
                      })
                    }
                    disabled={businessSaving}
                    className={inputClass}
                    placeholder="Tell customers about your services and specialties"
                  />
                </label>

                <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
                  Business address
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={businessForm.businessAddress}
                    onChange={(e) =>
                      setBusinessForm({
                        ...businessForm,
                        businessAddress: e.target.value,
                      })
                    }
                    disabled={businessSaving}
                    className={inputClass}
                    placeholder="Street, city, region, postal code"
                  />
                </label>
              </div>

              <fieldset className="mt-6 border-t border-zinc-200 pt-5">
                <legend className="text-sm font-semibold text-zinc-800">
                  Business image
                </legend>
                <p className="mt-1 text-sm text-zinc-600">
                  Paste a direct image URL. Leave blank to remove the business
                  image.
                </p>

                <label className="mt-3 block text-sm font-semibold text-zinc-800">
                  Business image URL
                  <input
                    type="text"
                    inputMode="url"
                    maxLength={1000}
                    value={businessForm.businessImage}
                    onChange={(e) =>
                      setBusinessForm({
                        ...businessForm,
                        businessImage: e.target.value,
                      })
                    }
                    disabled={businessSaving}
                    className={inputClass}
                    placeholder="https://example.com/business.jpg"
                  />
                </label>

                <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                  {businessImagePreview ? (
                    <div className="relative h-48 w-full">
                      <SmartImage
                        src={businessImagePreview}
                        alt="Business image preview"
                        fill
                        sizes="(max-width: 640px) 100vw, 768px"
                        className="object-cover"
                        fallback={
                          <div
                            aria-hidden="true"
                            className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-zinc-600"
                          >
                            Could not load this image preview.
                          </div>
                        }
                      />
                    </div>
                  ) : (
                    <div className="flex h-32 items-center justify-center px-4 text-center text-sm text-zinc-600">
                      No business image set.
                    </div>
                  )}
                </div>
              </fieldset>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-200 pt-5">
                <button
                  type="submit"
                  disabled={businessSaving}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
                >
                  {businessSaving ? "Saving…" : "Save business profile"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
