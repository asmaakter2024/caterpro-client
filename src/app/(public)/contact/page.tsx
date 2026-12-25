import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact | CaterPro",
  description:
    "Get in touch with CaterPro for help choosing a catering package or planning your next event.",
};

const CONTACT_DETAILS = [
  {
    label: "Address",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
    content: (
      <>
        House 12, Road 5
        <br />
        Banani, Dhaka 1213
        <br />
        Bangladesh
      </>
    ),
  },
  {
    label: "Phone",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z" />
      </svg>
    ),
    content: (
      <a
        href="tel:+8801712345678"
        className="underline-offset-4 transition-colors hover:text-primary hover:underline"
      >
        +880 1712-345678
      </a>
    ),
  },
  {
    label: "Email",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
    content: (
      <a
        href="mailto:hello@caterpro.com"
        className="underline-offset-4 transition-colors hover:text-primary hover:underline"
      >
        hello@caterpro.com
      </a>
    ),
  },
  {
    label: "Business hours",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
    content: (
      <>
        Monday – Saturday: 9:00 AM – 8:00 PM
        <br />
        Sunday: 10:00 AM – 4:00 PM
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <main className="flex-1">
      {/* Page heading */}
      <section
        aria-labelledby="contact-heading"
        className="relative overflow-hidden bg-cream"
      >
        <div aria-hidden="true" className="pointer-events-none">
          <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full bg-gold/15" />
          <div className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full bg-primary/5" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
            Contact us
          </p>
          <h1
            id="contact-heading"
            className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl"
          >
            We&apos;d love to hear about your next event
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-primary/70">
            Have a question about a catering package or need help planning your
            menu? Reach out to our team — we&apos;re happy to help.
          </p>
        </div>
      </section>

      {/* Contact details and form */}
      <section aria-label="Contact details and form" className="bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <aside className="flex flex-col gap-6">
            <div className="rounded-2xl border border-primary/10 bg-cream p-6 sm:p-8">
              <h2 className="text-xl font-bold text-primary">
                Contact information
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-primary/70">
                Reach our team directly using the details below.
              </p>

              <dl className="mt-6 space-y-5">
                {CONTACT_DETAILS.map((item) => (
                  <div key={item.label} className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-primary">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-primary">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-primary/70">
                        {item.content}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              <p className="mt-6 border-t border-primary/10 pt-5 text-xs leading-relaxed text-primary/60">
                Need catering support outside our regular hours? We arrange
                event-day support in advance for confirmed bookings.
              </p>
            </div>

            <div className="rounded-2xl bg-primary p-6 text-cream sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Planning an event?
              </p>
              <h2 className="mt-3 text-xl font-bold text-cream">
                Find a menu for your occasion
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">
                Explore curated menus and compare packages from trusted local
                caterers.
              </p>
              <Link
                href="/packages"
                className="mt-5 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
              >
                Explore Packages
              </Link>
            </div>
          </aside>

          <ContactForm />
        </div>
      </section>
    </main>
  );
}
