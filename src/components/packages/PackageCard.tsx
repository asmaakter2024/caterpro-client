import Link from "next/link";
import { SmartImage } from "@/components/shared/SmartImage";
import type { PackageSummary } from "@/types";

/** §7: `pricePerPerson` is minor units — UI divides for display (default BDT → ৳). */
function formatPrice(minorUnits: number): string {
  return `৳${(minorUnits / 100).toLocaleString("en-US")}`;
}

/**
 * Public package card (§2 `components/packages/`) — image, name, short
 * description, starting price per person and a View Details link.
 * The whole card is one link so it is keyboard-focusable as a single target.
 */
export function PackageCard({ pkg }: { pkg: PackageSummary }) {
  return (
    <Link
      href={`/packages/${pkg.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-cream transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <div className="relative h-44 w-full bg-primary/10">
        <SmartImage
          src={pkg.image}
          alt={pkg.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          fallback={
            <span
              aria-hidden="true"
              className="flex h-full items-center justify-center text-3xl font-bold text-primary/25"
            >
              C
            </span>
          }
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold text-primary">{pkg.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-primary/70">
          {pkg.description}
        </p>

        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="text-xs text-primary/70">
            Starting at{" "}
            <span className="text-base font-bold text-primary">{formatPrice(pkg.pricePerPerson)}</span>{" "}
            / person
          </p>
          <span className="shrink-0 text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}
