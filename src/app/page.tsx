import Link from "next/link";
import Image from "next/image";
import { FeaturedPackages } from "@/components/home/FeaturedPackages";

/**
 * Homepage — Hero section only (later sections get appended below in
 * subsequent stages). Brand colors come from the `primary` / `gold` /
 * `cream` theme tokens defined in globals.css.
 */
export default function Home() {
  return (
    <main>
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden bg-cream"
      >
        {/* Decorative brand shapes (screen-reader invisible) */}
        <div aria-hidden="true" className="pointer-events-none">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold/15" />
          <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-primary/5" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          {/* Copy */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              Catering for every occasion
            </p>

            <h1
              id="hero-heading"
              className="mt-4 text-4xl font-bold leading-tight tracking-tight text-primary sm:text-5xl"
            >
              Exceptional Catering for{" "}
              <span className="relative inline-block">
                Every Occasion
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-2 h-2 rounded-full bg-gold/70"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-primary/70 sm:text-lg">
              From intimate gatherings to grand celebrations, we bring
              freshly crafted menus, elegant presentation, and flawless
              service to your table.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/packages"
                className="rounded-lg bg-primary px-6 py-3 text-center text-sm font-semibold text-cream transition-colors hover:bg-[#1c2e26]"
              >
                Explore Packages
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-gold px-6 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 h-28 w-28 rounded-2xl border-2 border-gold/60"
            />
            <Image
              src="/hero-catering.jpg"
              alt="An elegant catered table filled with fresh dishes"
              width={1200}
              height={800}
              priority
              className="relative h-64 w-full rounded-2xl object-cover shadow-xl sm:h-80 md:h-[430px]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -right-5 hidden h-24 w-24 rounded-full bg-gold/25 sm:block"
            />
          </div>
        </div>
      </section>

      <FeaturedPackages />
    </main>
  );
}
