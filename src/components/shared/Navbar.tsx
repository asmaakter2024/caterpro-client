"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

/** Public navigation links (Navbar requirements: Home, Packages, About, Contact). */
const LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/**
 * CaterPro public navbar — brand, links, Login / Get Started actions and a
 * responsive mobile menu. Brand colors come from the `primary` / `gold` /
 * `cream` theme tokens defined in globals.css.
 *
 * `usePathname` reads runtime URL data, so the client hook lives behind a
 * Suspense boundary (required for dynamic routes with Cache Components).
 */
export function Navbar() {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          className="sticky top-0 z-40 h-16 border-b border-primary/10 bg-cream"
        />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // The dashboard renders its own role-aware sidebar + header (later stage).
  if (pathname.startsWith("/dashboard")) return null;

  const desktopLinkClass = (href: string) =>
    `border-b-2 pb-1 text-sm font-medium transition-colors ${
      pathname === href
        ? "border-gold text-primary"
        : "border-transparent text-primary/70 hover:text-primary"
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-primary/10 bg-cream">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
        aria-label="Main"
      >
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5"
          aria-label="CaterPro home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-gold">
            C
          </span>
          <span className="text-xl font-bold tracking-tight text-primary">CaterPro</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={desktopLinkClass(link.href)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="rounded-lg p-2 text-primary transition-colors hover:bg-primary/5 md:hidden"
        >
          {menuOpen ? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile panel */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-primary/10 px-4 pb-4 pt-2 md:hidden">
          <ul className="flex flex-col">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-primary/5 text-primary"
                      : "text-primary/70 hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={closeMenu}
              className="rounded-lg border border-primary/20 px-4 py-2.5 text-center text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className="rounded-lg bg-gold px-4 py-2.5 text-center text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
