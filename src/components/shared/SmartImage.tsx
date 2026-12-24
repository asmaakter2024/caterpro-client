"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { canUseNextImage, normalizeImageSrc } from "@/lib/images";

interface SmartImageProps {
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Shown when no image is set or the image fails to load. */
  fallback?: ReactNode;
}

/**
 * Image renderer for package/category media:
 * - local public assets + Cloudinary/whitelisted hosts use next/image;
 * - other external URLs (or blob/data previews) use a plain <img>;
 * - if the optimizer fails, retries directly with <img>, then shows fallback.
 */
export function SmartImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className,
  fallback = null,
}: SmartImageProps) {
  const resolved = normalizeImageSrc(src);
  const [failedNextSrc, setFailedNextSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!resolved || failedSrc === resolved) return <>{fallback}</>;

  if (canUseNextImage(resolved) && failedNextSrc !== resolved) {
    const markNextFailed = () => setFailedNextSrc(resolved);

    if (fill) {
      return (
        <Image
          src={resolved}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={className}
          onError={markNextFailed}
        />
      );
    }

    if (width && height) {
      return (
        <Image
          src={resolved}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={className}
          onError={markNextFailed}
        />
      );
    }
  }

  const markFailed = () => setFailedSrc(resolved);

  if (fill) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolved}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`absolute inset-0 h-full w-full ${className ?? ""}`}
        onError={markFailed}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={className}
      onError={markFailed}
    />
  );
}
