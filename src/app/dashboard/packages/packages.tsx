"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { Category, ManagedPackage } from "@/types";

const emptyForm = {
  name: "",
  description: "",
  category: "",
  pricePerPerson: "",
  minGuestCount: "",
  manager: "",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-orange-600";

/**
 * Manager packages (§10): list from `GET /api/manager/packages`, create form
 * (ADMIN + CATERING_MANAGER) posting to the same path with categories loaded
 * from `GET /api/categories`. Admins must name the owning manager (backend
 * rule); managers always own what they create.
 */
export default function PackagesPage() {
  const { data: session } = authClient.useSession();
  const role = session?.user?.role;
  const canCreate = role === "ADMIN" || role === "CATERING_MANAGER";
  const isAdmin = role === "ADMIN";

  const [packages, setPackages] = useState<ManagedPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [menuItems, setMenuItems] = useState<{ name: string; foodCategory: string }[]>([]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setListError(null);
    Promise.all([
      apiFetch<{ success: boolean; packages: ManagedPackage[] }>("/api/manager/packages"),
      apiFetch<{ success: boolean; categories: Category[] }>("/api/categories"),
    ])
      .then(([pkgRes, catRes]) => {
        setPackages(pkgRes.packages);
        setCategories(catRes.categories);
      })
      .catch((err: unknown) =>
        setListError(err instanceof Error ? err.message : "Failed to load packages"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categoryName = (id: string | null) =>
    id ? (categories.find((c) => c.id === id)?.name ?? "—") : "—";

  function onOpenForm() {
    setForm(emptyForm);
    setMenuItems([]);
    setFormError(null);
    setFormOpen(true);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiFetch("/api/manager/packages", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          pricePerPerson: Number(form.pricePerPerson),
          minGuestCount: Number(form.minGuestCount),
          ...(isAdmin ? { manager: form.manager } : {}),
          menuItems: menuItems
            .filter((item) => item.name.trim() && item.foodCategory.trim())
            .map((item) => ({ name: item.name.trim(), foodCategory: item.foodCategory.trim() })),
        }),
      });
      setNotice(`"${form.name}" created`);
      setFormOpen(false);
      load();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Could not create the package");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">My Packages</h1>
          <p className="mt-1 text-sm text-primary/70">
            {isAdmin ? "All packages across managers." : "Packages you own."}
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={onOpenForm}
            className="rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
          >
            New Package
          </button>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {listError && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {listError}
        </p>
      )}

      {/* Create form */}
      {canCreate && formOpen && (
        <form onSubmit={onSubmit} className="mt-6 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-primary">New package</h2>

          {formError && (
            <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-zinc-700 sm:col-span-2">
              Name *
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Gold Wedding Feast"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700 sm:col-span-2">
              Description *
              <textarea
                required
                rows={3}
                maxLength={1000}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
                placeholder="What this package includes"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Category *
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="">Select a category…</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Price per person * (minor units — 100 = 1 currency unit)
              <input
                required
                type="number"
                min={0}
                step={1}
                value={form.pricePerPerson}
                onChange={(e) => setForm({ ...form, pricePerPerson: e.target.value })}
                className={inputClass}
                placeholder="50000"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Minimum guests *
              <input
                required
                type="number"
                min={1}
                step={1}
                value={form.minGuestCount}
                onChange={(e) => setForm({ ...form, minGuestCount: e.target.value })}
                className={inputClass}
                placeholder="20"
              />
            </label>

            {isAdmin && (
              <label className="block text-sm font-medium text-zinc-700">
                Manager ID * (owner)
                <input
                  required
                  value={form.manager}
                  onChange={(e) => setForm({ ...form, manager: e.target.value })}
                  className={inputClass}
                  placeholder="Catering manager user id"
                />
              </label>
            )}
          </div>

          {/* Menu items (backend: optional array; each item needs name + foodCategory) */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-700">Menu items</p>
              <button
                type="button"
                onClick={() => setMenuItems([...menuItems, { name: "", foodCategory: "" }])}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              >
                + Add item
              </button>
            </div>

            {menuItems.length === 0 && (
              <p className="mt-2 text-sm text-zinc-500">No menu items yet (optional).</p>
            )}

            <div className="mt-2 grid gap-3">
              {menuItems.map((item, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    aria-label={`Menu item ${index + 1} name`}
                    maxLength={100}
                    value={item.name}
                    onChange={(e) =>
                      setMenuItems(menuItems.map((m, i) => (i === index ? { ...m, name: e.target.value } : m)))
                    }
                    className={inputClass}
                    placeholder="Dish name"
                  />
                  <input
                    aria-label={`Menu item ${index + 1} food category`}
                    maxLength={500}
                    value={item.foodCategory}
                    onChange={(e) =>
                      setMenuItems(menuItems.map((m, i) => (i === index ? { ...m, foodCategory: e.target.value } : m)))
                    }
                    className={inputClass}
                    placeholder="Main Course / Dessert / …"
                  />
                  <button
                    type="button"
                    aria-label={`Remove menu item ${index + 1}`}
                    onClick={() => setMenuItems(menuItems.filter((_, i) => i !== index))}
                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-50"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
            >
              {saving ? "Creating…" : "Create package"}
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
          <div role="status" aria-label="Loading packages" className="grid gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="h-24 animate-pulse rounded-xl border border-primary/10 bg-white" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-primary/20 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No packages yet</p>
            <p className="mt-1 text-sm text-primary/70">
              {canCreate ? "Create your first package with the button above." : "Check back soon."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {packages.map((pkg) => (
              <li key={pkg.id} className="rounded-xl border border-primary/10 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{pkg.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-primary/70">{pkg.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <span className="rounded-full bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary">
                      {categoryName(pkg.category)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        pkg.isActive && pkg.visibility
                          ? "bg-green-50 text-green-700"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {pkg.isActive && pkg.visibility ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-sm text-primary/70">
                  {(pkg.pricePerPerson / 100).toLocaleString("en-US")} / person · min{" "}
                  {pkg.minGuestCount} guests · {pkg.menuItems.length} menu items
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
