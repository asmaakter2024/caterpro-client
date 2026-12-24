"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { SmartImage } from "@/components/shared/SmartImage";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";
import {
  isImageFile,
  releasePreviewUrl,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import type { Category } from "@/types";

const emptyForm = { name: "", description: "" };

const inputClass =
  "mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-primary focus:ring-2 focus:ring-primary/15";

const uploadSignatureEndpoint = "/api/admin/categories/upload-signature";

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
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Category image: signed direct upload to Cloudinary (§15) — the API
  // secret never leaves the backend; we only receive upload params.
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
    apiFetch<{ success: boolean; categories: Category[] }>("/api/categories")
      .then((res) => {
        if (!cancelled) setCategories(res.categories);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(err instanceof Error ? err.message : "Failed to load categories");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function resetImage() {
    imageUploadSequence.current += 1;
    releasePreviewUrl(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    setImageUrl(null);
    setImageUploading(false);
    setImageError(null);
  }

  function closeForm() {
    resetImage();
    setFormError(null);
    setEditing(null);
    setFormOpen(false);
  }

  function openCreate() {
    resetImage();
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setActionError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    resetImage();
    setEditing(category);
    setForm({ name: category.name, description: category.description ?? "" });
    setImagePreview(category.image || null);
    setImageUrl(category.image || null);
    setFormError(null);
    setActionError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function removeImage() {
    resetImage();
    setFormError(null);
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
          `Please upload the selected image before ${editing ? "saving" : "creating"} the category.`,
      );
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: imageUrl ?? "",
    };

    setSaving(true);
    setFormError(null);
    setActionError(null);
    setNotice(null);
    try {
      if (editing) {
        await apiFetch(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice(`"${payload.name}" updated`);
      } else {
        await apiFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice(`"${payload.name}" created`);
      }
      closeForm();
      reload();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Could not save the category");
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
      if (editing?.id === category.id) closeForm();
      reload();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Could not delete the category");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">Categories</h1>
          <p className="mt-1 text-sm text-zinc-700">
            {isAdmin
              ? "Create and manage the categories used by package filters."
              : "Available categories."}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="self-start rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-[#c78b35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:self-auto"
          >
            New Category
          </button>
        )}
      </div>

      {/* Success / error notices */}
      {notice && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-900"
        >
          {notice}
        </p>
      )}
      {(actionError || listError) && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {actionError ?? listError}
        </p>
      )}

      {/* Create / edit form */}
      {isAdmin && formOpen && (
        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-primary">
            {editing ? "Edit category" : "New category"}
          </h2>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {formError}
            </p>
          )}

          <div className="mt-5 grid gap-5">
            <label className="block text-sm font-semibold text-zinc-800">
              Name <span aria-hidden="true">*</span>
              <input
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Wedding Catering"
              />
            </label>

            <label className="block text-sm font-semibold text-zinc-800">
              Description
              <textarea
                rows={3}
                maxLength={500}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
                placeholder="Short description shown in filters (optional)"
              />
            </label>
          </div>

          <fieldset className="mt-6 border-t border-zinc-200 pt-5">
            <legend className="text-sm font-semibold text-zinc-800">Category image</legend>
            <p className="mt-1 text-sm text-zinc-600">
              Choose a JPG, PNG, WebP or GIF image. It uploads to Cloudinary and is used on
              category cards.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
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
              {imagePreview && (
                <button
                  type="button"
                  onClick={removeImage}
                  disabled={imageUploading || saving}
                  className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-60"
                >
                  Remove image
                </button>
              )}
            </div>

            {imagePreview ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Category image preview"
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

          <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-200 pt-5">
            <button
              type="submit"
              disabled={saving || imageUploading || !!imageError || (!!imageFile && !imageUrl)}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26] disabled:opacity-60"
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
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
          <div role="status" aria-label="Loading categories" className="grid gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                aria-hidden="true"
                className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-cream px-6 py-12 text-center">
            <p className="font-semibold text-primary">No categories yet</p>
            <p className="mt-1 text-sm text-zinc-700">
              {isAdmin ? "Create the first one with the button above." : "Check back soon."}
            </p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    <SmartImage
                      src={category.image}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                      fallback={
                        <div
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center bg-zinc-50 p-1 text-center text-xs font-medium text-zinc-600"
                        >
                          No image
                        </div>
                      }
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-primary">{category.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-700">
                      {category.description || "No description provided."}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      disabled={deletingId === category.id}
                      className="rounded-lg border border-red-300 px-3.5 py-2 text-sm font-medium text-red-800 transition-colors hover:bg-red-50 disabled:opacity-60"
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
