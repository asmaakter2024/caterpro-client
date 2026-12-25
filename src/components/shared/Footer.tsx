"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/packages", label: "Packages" },
];

const SOCIAL_LINKS = [
  {
    label: "CaterPro on X",
    href: "https://x.com/caterpro",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
      </svg>
    ),
  },
  {
    label: "CaterPro on Facebook",
    href: "https://www.facebook.com/caterpro",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12Z" />
      </svg>
    ),
  },
  {
    label: "CaterPro on Instagram",
    href: "https://www.instagram.com/caterpro",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

/**
 * CaterPro public footer — brand, quick links, contact details and social
 * links. Uses `usePathname` behind Suspense (Cache Components requirement) and
 * stays hidden inside the dashboard, which has its own app chrome.
 */
export function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterContent />
    </Suspense>
  );
}

function FooterContent() {
  const pathname = usePathname();

  if (pathname.startsWith("/dashboard")) return null;

  return (
    <footer className="mt-auto border-t-2 border-gold/70 bg-primary text-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand + description + social links */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="CaterPro home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-lg font-bold text-primary">
                C
              </span>
              <span className="text-xl font-bold tracking-tight text-cream">
                CaterPro
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
              CaterPro connects hosts with trusted local caterers and curated
              menus for weddings, corporate events, and every celebration in
              between.
            </p>

            <ul className="mt-6 flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-gold hover:bg-gold hover:text-primary"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Quick links
            </h2>
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact information */}
          <div className="lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Contact
            </h2>
            <address className="mt-4 space-y-3 text-sm not-italic leading-relaxed text-cream/75">
              <p>
                House 12, Road 5
                <br />
                Banani, Dhaka 1213
                <br />
                Bangladesh
              </p>
              <p>
                <a
                  href="tel:+8801712345678"
                  className="transition-colors hover:text-gold"
                >
                  +880 1712-345678
                </a>
              </p>
              <p>
                <a
                  href="mailto:hello@caterpro.com"
                  className="transition-colors hover:text-gold"
                >
                  hello@caterpro.com
                </a>
              </p>
              <p className="text-xs text-cream/60">
                Mon – Sat: 9:00 AM – 8:00 PM
                <br />
                Sun: 10:00 AM – 4:00 PM
              </p>
            </address>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Catering for every occasion.</p>
        </div>
      </div>
    </footer>
  );
}
