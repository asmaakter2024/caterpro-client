"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { Category } from "@/types";

const emptyForm = { name: "", description: "", image: "" };

/**
 * Category management (§10 admin): list from `GET /api/categories`,
 * create/edit/delete through `/api/admin/categories` (admin only).
 * Non-admins see the same list read-only.
 */
export default function CategoriesPage() {
  const { data: session } = authClient.useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setListError(null);
    apiFetch<{ success: boolean; categories: Category[] }>("/api/categories")
      .then((res) => setCategories(res.categories))
      .catch((err: unknown) =>
        setListError(err instanceof Error ? err.message : "Failed to load categories"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setActionError(null);
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setForm({ name: category.name, description: category.description, image: category.image });
    setActionError(null);
    setFormOpen(true);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setActionError(null);
    try {
      if (editing) {
        await apiFetch(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        setNotice(`"${form.name}" updated`);
      } else {
        await apiFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setNotice(`"${form.name}" created`);
      }
      setFormOpen(false);
      load();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Could not save the category");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(category: Category) {
    if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) return;
    setDeletingId(category.id);
    setActionError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      setNotice(`"${category.name}" deleted`);
      load();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Could not delete the category");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">Categories</h1>
          <p className="mt-1 text-sm text-primary/70">
            {isAdmin ? "Create and manage the categories used by package filters." : "Available categories."}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
          >
            New Category
          </button>
        )}
      </div>

      {/* Success / error notices */}
      {notice && (
        <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {(actionError || listError) && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError ?? listError}
        </p>
      )}

      {/* Create / edit form */}
      {isAdmin && formOpen && (
        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-primary">
            {editing ? "Edit category" : "New category"}
          </h2>

          <label className="mt-4 block text-sm font-medium text-zinc-700">
            Name *
            <input
              required
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-orange-600"
              placeholder="Wedding Package"
            />
          </label>

          <label className="mt-3 block text-sm font-medium text-zinc-700">
            Description
            <textarea
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-orange-600"
              placeholder="Short description shown in filters"
            />
          </label>

          <label className="mt-3 block text-sm font-medium text-zinc-700">
            Image URL
            <input
              type="url"
              maxLength={500}
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-orange-600"
              placeholder="https://…"
            />
          </label>

          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="mt-6">
        {loading ? (
          <div role="status" aria-label="Loading categories" className="grid gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="h-20 animate-pulse rounded-xl border border-primary/10 bg-white" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No categories yet</p>
            <p className="mt-1 text-sm text-primary/70">
              {isAdmin ? "Create the first one with the button above." : "Check back soon."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-col gap-3 rounded-xl border border-primary/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-primary">{category.name}</p>
                  {category.description && (
                    <p className="mt-0.5 line-clamp-2 text-sm text-primary/70">{category.description}</p>
                  )}
                </div>
                {isAdmin && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="rounded-lg border border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      disabled={deletingId === category.id}
                      className="rounded-lg border border-red-200 px-3.5 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingId === category.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
