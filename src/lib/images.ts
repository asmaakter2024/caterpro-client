/**
 * Shared image-URL helpers (keep the host list in sync with
 * `remotePatterns` in `next.config.ts`).
 *
 * - Local public assets (e.g. `/hero-catering.jpg`) are supported as-is.
 * - Cloudinary secure URLs are optimized through next/image.
 * - Other external URLs (e.g. legacy/seed data or a pasted menu-item URL)
 *   are rendered with a plain <img> fallback so an unconfigured host can
 *   never crash a page.
 */
export const NEXT_IMAGE_HOSTS = new Set([
  "res.cloudinary.com",
  "img.magnific.com",
  "as2.ftcdn.net",
  "png.pngtree.com",
  "encrypted-tbn0.gstatic.com",
]);

/** Normalizes stored image values for display (URLs, local paths, empty). */
export function normalizeImageSrc(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";

  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;

  if (trimmed.startsWith("//")) return `https:${trimmed}`;

  // Old records may still use plain HTTP Cloudinary URLs.
  if (trimmed.toLowerCase().startsWith("http://res.cloudinary.com/")) {
    return `https://${trimmed.slice("http://".length)}`;
  }

  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;

  // Existing local assets may be stored as `public/foo.jpg` or `foo.jpg`.
  const withoutPublicPrefix = trimmed.replace(/^public\//i, "");
  return `/${withoutPublicPrefix}`;
}

/** True when next/image is configured to serve the resolved source. */
export function canUseNextImage(value: string | null | undefined): boolean {
  const src = normalizeImageSrc(value);
  if (!src) return false;
  if (src.startsWith("/")) return true;

  try {
    const url = new URL(src);
    return url.protocol === "https:" && NEXT_IMAGE_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}
