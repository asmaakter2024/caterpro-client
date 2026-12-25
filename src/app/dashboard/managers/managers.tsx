"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-orange-600";

/**
 * Admin-only manager account creation (§5.3): posts to
 * `POST /api/admin/users/managers`; the backend creates the account through
 * Better Auth and assigns the CATERING_MANAGER role server-side — clients
 * never send a role.
 */
export default function ManagersPage() {
  const { data: session } = authClient.useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [resetForm, setResetForm] = useState({ manager: "", newPassword: "" });
  const [resetting, setResetting] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  async function onResetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetting(true);
    setResetError(null);
    setResetNotice(null);
    try {
      const manager = resetForm.manager.trim();
      const res = await apiFetch<{ success: boolean; manager: { email: string } }>(
        `/api/admin/users/managers/${encodeURIComponent(manager)}/password`,
        {
          method: "PATCH",
          body: JSON.stringify({ newPassword: resetForm.newPassword }),
        },
      );
      setResetNotice(`Password reset for ${res.manager.email}.`);
      setResetForm({ manager: "", newPassword: "" });
    } catch (err: unknown) {
      setResetError(err instanceof Error ? err.message : "Could not reset the manager password");
    } finally {
      setResetting(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ success: boolean; user: { email: string } }>("/api/admin/users/managers", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setNotice(`Manager account created: ${res.user.email}`);
      setForm({ name: "", email: "", password: "" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not create the manager account");
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
        <p className="font-semibold text-primary">Admins only</p>
        <p className="mt-1 text-sm text-primary/70">
          Manager accounts are created by an administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-primary">Managers</h1>
      <p className="mt-1 text-sm text-primary/70">
        Create a catering manager account — the role is assigned server-side.
      </p>

      {notice && (
        <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-6 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium text-zinc-700">
          Name *
          <input
            required
            maxLength={80}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
            placeholder="Manager name"
          />
        </label>

        <label className="mt-3 block text-sm font-medium text-zinc-700">
          Email *
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
            placeholder="manager@example.com"
          />
        </label>

        <label className="mt-3 block text-sm font-medium text-zinc-700">
          Password * (min. 8 characters)
          <input
            required
            type="password"
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={inputClass}
            placeholder="••••••••"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 w-full rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35] disabled:opacity-60"
        >
          {saving ? "Creating…" : "Create manager account"}
        </button>
      </form>

      <section className="mt-8">
        <h2 className="text-lg font-bold text-primary">Reset manager password</h2>
        <p className="mt-1 text-sm text-primary/70">
          Set a new password for an existing CATERING_MANAGER account.
        </p>

        {resetNotice && (
          <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {resetNotice}
          </p>
        )}
        {resetError && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {resetError}
          </p>
        )}

        <form onSubmit={onResetSubmit} className="mt-4 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
          <label className="block text-sm font-medium text-zinc-700">
            Manager email or account ID *
            <input
              required
              value={resetForm.manager}
              onChange={(e) => setResetForm({ ...resetForm, manager: e.target.value })}
              className={inputClass}
              placeholder="manager@example.com"
              autoComplete="off"
            />
          </label>

          <label className="mt-3 block text-sm font-medium text-zinc-700">
            New password * (min. 8 characters)
            <input
              required
              type="password"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={resetForm.newPassword}
              onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })}
              className={inputClass}
              placeholder="••••••••"
            />
          </label>

          <button
            type="submit"
            disabled={resetting}
            className="mt-5 w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {resetting ? "Resetting…" : "Reset password"}
          </button>
        </form>
      </section>
    </div>
  );
}
