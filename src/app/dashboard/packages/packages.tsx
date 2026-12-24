"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { SmartImage } from "@/components/shared/SmartImage";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import {
  isImageFile,
  releasePreviewUrl,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import type { Category, ManagedPackage } from "@/types";

interface MenuItemForm {
  name: string;
  foodCategory: string;
  description: string;
  image: string;
}

const emptyForm = {
  name: "",
  description: "",
  category: "",
  pricePerPerson: "",
  minGuestCount: "",
  additionalInfo: "",
  manager: "",
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-primary focus:ring-2 focus:ring-primary/15";

const uploadSignatureEndpoint = "/api/manager/packages/upload-signature";

/**
 * Manager packages (§10): list from `GET /api/manager/packages`, create/edit/
 * delete through the same routes (ADMIN + CATERING_MANAGER) with categories
 * loaded from `GET /api/categories`. Admins must name the owning manager when
 * creating (backend rule); managers always own what they create.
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
  const [actionError, setActionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedPackage | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [menuItems, setMenuItems] = useState<MenuItemForm[]>([]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Cover image: signed direct upload to Cloudinary (§11) — the API secret
  // never leaves the backend; we only get upload params back.
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const imageUploadSequence = useRef(0);

  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setListError(null);
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiFetch<{ success: boolean; packages: ManagedPackage[] }>("/api/manager/packages"),
      apiFetch<{ success: boolean; categories: Category[] }>("/api/categories"),
    ])
      .then(([pkgRes, catRes]) => {
        if (cancelled) return;
        setPackages(pkgRes.packages);
        setCategories(catRes.categories);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(err instanceof Error ? err.message : "Failed to load packages");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const categoryName = (id: string | null) =>
    id ? (categories.find((c) => c.id === id)?.name ?? "—") : "—";

  function closeForm() {
    imageUploadSequence.current += 1;
    releasePreviewUrl(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    setImageUrl(null);
    setImageUploading(false);
    setImageError(null);
    setFormError(null);
    setEditing(null);
    setFormOpen(false);
  }

  function onOpenCreate() {
    closeForm();
    setForm(emptyForm);
    setMenuItems([]);
    setFormOpen(true);
  }

  function onOpenEdit(pkg: ManagedPackage) {
    closeForm();
    setEditing(pkg);
    setForm({
      name: pkg.name,
      description: pkg.description,
      category: pkg.category ?? "",
      pricePerPerson: String(pkg.pricePerPerson),
      minGuestCount: String(pkg.minGuestCount),
      additionalInfo: pkg.additionalInfo,
      manager: pkg.manager,
    });
    setMenuItems(
      pkg.menuItems.map((item) => ({
        name: item.name,
        foodCategory: item.foodCategory,
        description: item.description,
        image: item.image,
      })),
    );
    setImagePreview(pkg.image || null);
    setImageUrl(pkg.image || null);
    setFormOpen(true);
  }

  async function onImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const uploadSequence = ++imageUploadSequence.current;

    if (!isImageFile(file)) {
      releasePreviewUrl(imagePreview);
      setImageFile(file);
      setImagePreview(null);
      setImageUrl(null);
      setImageUploading(false);
      setImageError("Please select an image file.");
      return;
    }

    releasePreviewUrl(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl(null);
    setImageError(null);
    setFormError(null);
    setImageUploading(true);

    try {
      const secureUrl = await uploadImageToCloudinary(file, uploadSignatureEndpoint);
      if (uploadSequence === imageUploadSequence.current) {
        setImageUrl(secureUrl);
        setImageError(null);
      }
    } catch (err: unknown) {
      if (uploadSequence === imageUploadSequence.current) {
        setImageUrl(null);
        setImageError(err instanceof Error ? err.message : "Could not upload the image.");
      }
    } finally {
      if (uploadSequence === imageUploadSequence.current) {
        setImageUploading(false);
      }
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (imageUploading) return;
    if (imageError || (imageFile && !imageUrl)) {
      setFormError(
        imageError ??
          `Please upload the selected image before ${editing ? "saving" : "creating"} the package.`,
      );
      return;
    }

    const hasIncompleteItem = menuItems.some((item) => {
      const hasAny =
        item.name.trim() || item.foodCategory.trim() || item.description.trim() || item.image.trim();
      return hasAny && !(item.name.trim() && item.foodCategory.trim());
    });
    if (hasIncompleteItem) {
      setFormError("Each menu item needs a name and a food category.");
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      image: imageUrl ?? "",
      category: form.category,
      pricePerPerson: Number(form.pricePerPerson),
      minGuestCount: Number(form.minGuestCount),
      additionalInfo: form.additionalInfo,
      menuItems: menuItems
        .filter((item) => item.name.trim() && item.foodCategory.trim())
        .map((item) => ({
          name: item.name.trim(),
          foodCategory: item.foodCategory.trim(),
          description: item.description.trim(),
          image: item.image.trim(),
        })),
      ...(!editing && isAdmin ? { manager: form.manager } : {}),
    };

    setSaving(true);
    setFormError(null);
    setActionError(null);
    try {
      if (editing) {
        await apiFetch(`/api/manager/packages/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice(`"${form.name}" updated`);
      } else {
        await apiFetch("/api/manager/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice(`"${form.name}" created`);
      }
      closeForm();
      reload();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : `Could not ${editing ? "update" : "create"} the package`,
      );
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(pkg: ManagedPackage) {
    if (
      !window.confirm(
        `Delete "${pkg.name}"? Packages with existing bookings cannot be deleted.`,
      )
    ) {
      return;
    }
    setDeletingId(pkg.id);
    setActionError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/manager/packages/${pkg.id}`, { method: "DELETE" });
      setNotice(`"${pkg.name}" deleted`);
      if (editing?.id === pkg.id) closeForm();
      reload();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Could not delete the package");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">My Packages</h1>
          <p className="mt-1 text-sm text-zinc-700">
            {isAdmin ? "All packages across managers." : "Packages you own."}
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="self-start rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-[#c78b35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:self-auto"
          >
            New Package
          </button>
        )}
      </div>

      {notice && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
        >
          {notice}
        </p>
      )}
      {(listError || actionError) && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {listError ?? actionError}
        </p>
      )}

      {/* Create / edit form */}
      {canCreate && formOpen && (
        <form onSubmit={onSubmit} className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-primary">
            {editing ? "Edit package" : "New package"}
          </h2>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {formError}
            </p>
          )}

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
              Name <span aria-hidden="true">*</span>
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Gold Wedding Feast"
              />
            </label>

            <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
              Description <span aria-hidden="true">*</span>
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

            <label className="block text-sm font-semibold text-zinc-800">
              Category <span aria-hidden="true">*</span>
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

            <label className="block text-sm font-semibold text-zinc-800">
              Price per person <span aria-hidden="true">*</span>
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
              <span className="mt-1.5 block text-xs font-normal text-zinc-600">
                Enter the amount in minor units (100 = 1 currency unit).
              </span>
            </label>

            <label className="block text-sm font-semibold text-zinc-800">
              Minimum guests <span aria-hidden="true">*</span>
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

            {isAdmin && !editing && (
              <label className="block text-sm font-semibold text-zinc-800">
                Manager ID <span aria-hidden="true">*</span>
                <input
                  required
                  value={form.manager}
                  onChange={(e) => setForm({ ...form, manager: e.target.value })}
                  className={inputClass}
                  placeholder="Catering manager user ID"
                />
                <span className="mt-1.5 block text-xs font-normal text-zinc-600">
                  Owner of the new package.
                </span>
              </label>
            )}

            <label className="block text-sm font-semibold text-zinc-800 sm:col-span-2">
              Additional information
              <textarea
                rows={2}
                maxLength={1000}
                value={form.additionalInfo}
                onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
                className={inputClass}
                placeholder="Optional details such as setup, serving style or notes"
              />
            </label>
          </div>

          <fieldset className="mt-6 border-t border-zinc-200 pt-5">
            <legend className="text-sm font-semibold text-zinc-800">Package image</legend>
            <p className="mt-1 text-sm text-zinc-600">
              Choose a JPG, PNG, WebP or GIF image. It uploads to Cloudinary and is shown on the
              package card.
            </p>

            <div className="mt-3">
              <label
                className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-zinc-400 bg-zinc-50 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-cream focus-within:ring-2 focus-within:ring-primary/20 ${
                  imageUploading || saving ? "cursor-not-allowed opacity-60" : ""
                }`}
              >
                {imageUploading
                  ? "Uploading…"
                  : imagePreview
                    ? "Replace image"
                    : "Choose image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={onImageChange}
                  disabled={imageUploading || saving}
                  className="sr-only"
                />
              </label>
            </div>

            {imagePreview ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Package image preview"
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : (
              <div className="mt-4 flex h-32 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 text-center text-sm text-zinc-600">
                No image selected yet.
              </div>
            )}

            {imageUploading && (
              <p role="status" className="mt-3 text-sm font-medium text-zinc-700">
                Uploading image…
              </p>
            )}
            {imageUrl && !imageUploading && (
              <p role="status" className="mt-3 text-sm font-medium text-green-800">
                Image {editing && !imageFile ? "ready" : "uploaded successfully"}.
              </p>
            )}
            {imageError && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-800">
                {imageError}
              </p>
            )}
          </fieldset>

          {/* Menu items (backend: optional array; each item needs name + foodCategory) */}
          <div className="mt-6 border-t border-zinc-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-800">Menu items</p>
                <p className="mt-1 text-sm text-zinc-600">
                  Optional. Each item needs a dish name and food category.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setMenuItems([
                    ...menuItems,
                    { name: "", foodCategory: "", description: "", image: "" },
                  ])
                }
                className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                + Add item
              </button>
            </div>

            {menuItems.length === 0 && (
              <p className="mt-3 text-sm text-zinc-600">No menu items added yet.</p>
            )}

            <div className="mt-3 grid gap-3">
              {menuItems.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-zinc-800">
                      Menu item {index + 1}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove menu item ${index + 1}`}
                      onClick={() => setMenuItems(menuItems.filter((_, i) => i !== index))}
                      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-white"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-zinc-800">
                      Dish name <span aria-hidden="true">*</span>
                      <input
                        maxLength={100}
                        value={item.name}
                        onChange={(e) =>
                          setMenuItems(
                            menuItems.map((m, i) =>
                              i === index ? { ...m, name: e.target.value } : m,
                            ),
                          )
                        }
                        className={inputClass}
                        placeholder="Dish name"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-zinc-800">
                      Food category <span aria-hidden="true">*</span>
                      <input
                        maxLength={500}
                        value={item.foodCategory}
                        onChange={(e) =>
                          setMenuItems(
                            menuItems.map((m, i) =>
                              i === index ? { ...m, foodCategory: e.target.value } : m,
                            ),
                          )
                        }
                        className={inputClass}
                        placeholder="Main Course / Appetizer / Dessert / Beverage"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-zinc-800">
                      Description
                      <input
                        maxLength={500}
                        value={item.description}
                        onChange={(e) =>
                          setMenuItems(
                            menuItems.map((m, i) =>
                              i === index ? { ...m, description: e.target.value } : m,
                            ),
                          )
                        }
                        className={inputClass}
                        placeholder="Short description (optional)"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-zinc-800">
                      Image URL
                      <input
                        maxLength={500}
                        value={item.image}
                        onChange={(e) =>
                          setMenuItems(
                            menuItems.map((m, i) =>
                              i === index ? { ...m, image: e.target.value } : m,
                            ),
                          )
                        }
                        className={inputClass}
                        placeholder="https://… (optional)"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-200 pt-5">
            <button
              type="submit"
              disabled={saving || imageUploading || !!imageError || (!!imageFile && !imageUrl)}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
            >
              {saving
                ? editing
                  ? "Saving…"
                  : "Creating…"
                : editing
                  ? "Save changes"
                  : "Create package"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-60"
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
              <div
                key={i}
                aria-hidden="true"
                className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No packages yet</p>
            <p className="mt-1 text-sm text-zinc-700">
              {canCreate ? "Create your first package with the button above." : "Check back soon."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {packages.map((pkg) => (
              <li
                key={pkg.id}
                className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 sm:h-20 sm:w-28">
                    <SmartImage
                      src={pkg.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 112px"
                      className="object-cover"
                      fallback={
                        <span
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center bg-zinc-50 text-2xl font-bold text-primary/25"
                        >
                          C
                        </span>
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-semibold text-primary">{pkg.name}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-zinc-700">{pkg.description}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                          {categoryName(pkg.category)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            pkg.isActive && pkg.visibility
                              ? "bg-green-100 text-green-800"
                              : "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {pkg.isActive && pkg.visibility ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-zinc-700">
                      {(pkg.pricePerPerson / 100).toLocaleString("en-US")} / person · min{" "}
                      {pkg.minGuestCount} guests · {pkg.menuItems.length} menu items
                    </p>
                    {pkg.additionalInfo && (
                      <p className="mt-1 text-sm text-zinc-600">{pkg.additionalInfo}</p>
                    )}
                  </div>
                </div>

                {pkg.menuItems.length > 0 && (
                  <details className="mt-3 text-sm text-zinc-700">
                    <summary className="cursor-pointer font-medium text-primary">
                      View menu ({pkg.menuItems.length})
                    </summary>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {pkg.menuItems.map((item, index) => (
                        <li key={`${item.id}-${index}`} className="rounded-lg bg-cream px-3 py-2">
                          <span className="font-medium text-primary">{item.name}</span>
                          <span className="text-zinc-700"> · {item.foodCategory}</span>
                          {item.description && (
                            <p className="mt-1 text-xs text-zinc-600">{item.description}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

                {canCreate && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(pkg)}
                      className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(pkg)}
                      disabled={deletingId === pkg.id}
                      className="rounded-lg border border-red-300 px-3.5 py-2 text-sm font-medium text-red-800 transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingId === pkg.id ? "Deleting…" : "Delete"}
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
