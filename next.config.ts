import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Package/category images are stored as URLs: uploaded images live on
  // Cloudinary, while existing records may reference local public assets or
  // previously-saved external image hosts. next/image only optimizes remote
  // URLs from explicitly allowed hosts; keep this list in sync with
  // `src/lib/images.ts` (used by SmartImage to fall back to plain <img>).
  images: {
    remotePatterns: [
      // Cloudinary uploads (packages + categories).
      { protocol: "https", hostname: "res.cloudinary.com" },
      // External image host reported on the Package Details page.
      { protocol: "https", hostname: "img.magnific.com" },
      // Hosts already referenced by existing seeded/legacy image URLs.
      { protocol: "https", hostname: "as2.ftcdn.net" },
      { protocol: "https", hostname: "png.pngtree.com" },
      { protocol: "https", hostname: "encrypted-tbn0.gstatic.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
