import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | CaterPro",
  description:
    "Learn about CaterPro, our mission and vision, and the catering services we help bring to every occasion.",
};

const WHY_CHOOSE_US = [
  {
    title: "Trusted catering professionals",
    description:
      "Work with dedicated catering managers who publish their own menus and packages on CaterPro.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path d="M12 3 5 6v5c0 4.5 2.9 8.2 7 10 4.1-1.8 7-5.5 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Clear, flexible menus",
    description:
      "Compare packages and per-person pricing to find options that fit your occasion, guest count, and budget.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path d="M5 4h14v16H5z" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    ),
  },
  {
    title: "Made for every occasion",
    description:
      "From weddings and corporate lunches to birthdays and intimate dinners, find catering for the moment.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        <circle cx="12" cy="12" r="3.5" />
      </svg>
    ),
  },
  {
    title: "Simple, transparent planning",
    description:
      "Package details, pricing, and booking information live in one place, so you always know what to expect.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16M9 14h2M14 14h2M9 17h2" />
      </svg>
    ),
  },
];

const SERVICES = [
  {
    title: "Wedding Catering",
    image: "/about-gathering.jpg",
    alt: "Elegant reception table set with flowers and glassware for a wedding",
    description:
      "Elegant menus and polished service for engagements, ceremonies, and receptions, with packages tailored to your guest count.",
  },
  {
    title: "Corporate Catering",
    image: "/about-buffet.jpg",
    alt: "Freshly prepared buffet spread for a corporate gathering",
    description:
      "Breakfasts, working lunches, workshops, and company celebrations delivered with professional, reliable service.",
  },
  {
    title: "Private Celebrations",
    image: "/hero-catering.jpg",
    alt: "Chef-prepared dishes arranged for a private celebration",
    description:
      "Make birthdays, anniversaries, reunions, and family gatherings easy with crowd-pleasing menus and flexible options.",
  },
  {
    title: "Custom & Full-Service Menus",
    image: "/about-chef.jpg",
    alt: "Catering team preparing and tasting dishes in a kitchen",
    description:
      "From canapes and buffets to plated dinners, find chef-crafted menus and additional details to suit your event.",
  },
];

const STORY_POINTS = [
  "Curated menus from trusted catering professionals",
  "Clear per-person pricing and package details",
  "A simple way to book for weddings, work events, and celebrations",
];

export default function AboutPage() {
  return (
    <main className="flex-1">
      {/* Hero / company introduction */}
      <section
        aria-labelledby="about-heading"
        className="relative overflow-hidden bg-cream"
      >
        <div aria-hidden="true" className="pointer-events-none">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold/15" />
          <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-primary/5" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              About CaterPro
            </p>
            <h1
              id="about-heading"
              className="mt-4 text-4xl font-bold leading-tight tracking-tight text-primary sm:text-5xl"
            >
              Great food, memorable occasions,{" "}
              <span className="relative inline-block">
                made simple.
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-2 h-2 rounded-full bg-gold/70"
                />
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-primary/70 sm:text-lg">
              CaterPro is a modern catering platform connecting people with
              trusted local caterers. From intimate dinners to grand
              celebrations, we help you discover curated menus, compare
              packages, and book the right team with confidence.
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

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-primary/75">
              <li className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-gold"
                />
                Curated menus
              </li>
              <li className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-gold"
                />
                Trusted local caterers
              </li>
              <li className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-gold"
                />
                Every occasion
              </li>
            </ul>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 h-28 w-28 rounded-2xl border-2 border-gold/60"
            />
            <Image
              src="/about-gathering.jpg"
              alt="An elegantly set table with flowers and glassware ready for a catered celebration"
              width={1200}
              height={800}
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="relative h-72 w-full rounded-2xl object-cover shadow-xl sm:h-96 md:h-[430px]"
            />
            <div className="absolute -bottom-6 left-4 hidden w-44 overflow-hidden rounded-xl border-4 border-cream shadow-xl sm:block lg:-left-6 lg:w-56">
              <Image
                src="/about-chef.jpg"
                alt="Catering team preparing dishes together in the kitchen"
                width={400}
                height={300}
                sizes="224px"
                className="h-32 w-full object-cover lg:h-36"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -right-5 hidden h-24 w-24 rounded-full bg-gold/25 sm:block"
            />
          </div>
        </div>
      </section>

      {/* Company introduction */}
      <section aria-labelledby="story-heading" className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 h-full w-full rounded-2xl bg-gold/20"
            />
            <Image
              src="/about-buffet.jpg"
              alt="A generous buffet of freshly prepared dishes with flowers for a catered event"
              width={1200}
              height={800}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="relative h-72 w-full rounded-2xl object-cover shadow-lg sm:h-96"
            />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              Who we are
            </p>
            <h2
              id="story-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl"
            >
              Catering made personal. Planning made simple.
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-primary/70">
              <p>
                At CaterPro, we believe the food at an event is about more than
                a menu — it is part of how people remember the day. That is why
                we bring customers and experienced catering managers together
                in one simple, transparent place.
              </p>
              <p>
                Whether you are planning a wedding, a corporate gathering, or a
                family celebration, our platform makes it easy to find menus
                that fit your occasion, guest count, and budget. Every package
                is presented clearly, so you can focus on enjoying the moment
                while your caterer takes care of the table.
              </p>
            </div>

            <ul className="mt-7 space-y-3">
              {STORY_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm font-medium text-primary"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-primary"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href="/packages"
              className="mt-8 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Browse catering packages →
            </Link>
          </div>
        </div>
      </section>

      {/* Mission and vision */}
      <section aria-labelledby="purpose-heading" className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              What drives us
            </p>
            <h2
              id="purpose-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl"
            >
              Our mission and vision
            </h2>
            <p className="mt-3 text-base leading-relaxed text-primary/70">
              We are building a simpler, more personal way to bring great
              catering to every table.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-primary/10 bg-white p-7 shadow-sm sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/20 text-primary">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-6 w-6"
                >
                  <path d="M12 20c4.4-2.2 7-5.4 7-9a7 7 0 1 0-14 0c0 3.6 2.6 6.8 7 9Z" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </span>
              <h3 className="mt-5 text-xl font-bold text-primary">
                Our Mission
              </h3>
              <p className="mt-3 text-base leading-relaxed text-primary/70">
                To make exceptional catering effortless to find and easy to
                book — connecting every host with trusted local caterers and
                menus that bring people together.
              </p>
            </article>

            <article className="rounded-2xl bg-primary p-7 text-cream shadow-sm sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-primary">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-6 w-6"
                >
                  <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </span>
              <h3 className="mt-5 text-xl font-bold text-cream">
                Our Vision
              </h3>
              <p className="mt-3 text-base leading-relaxed text-cream/80">
                To become the most trusted catering platform in every community
                we serve, where every celebration is paired with delicious food
                and thoughtful service.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section aria-labelledby="why-heading" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              The CaterPro difference
            </p>
            <h2
              id="why-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl"
            >
              Why choose CaterPro
            </h2>
            <p className="mt-3 text-base leading-relaxed text-primary/70">
              Thoughtful menus, dependable caterers, and a booking experience
              built around your event.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-primary/10 bg-cream p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  {item.icon}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-primary">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-primary/70">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Catering services */}
      <section aria-labelledby="services-heading" className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                What we cater
              </p>
              <h2
                id="services-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl"
              >
                Catering services for every occasion
              </h2>
              <p className="mt-3 text-base leading-relaxed text-primary/70">
                Explore menus designed for the moments that matter, each
                prepared and served by experienced catering managers.
              </p>
            </div>
            <Link
              href="/packages"
              className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline sm:pb-1"
            >
              View All Packages →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <article
                key={service.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="relative h-44 w-full bg-primary/10">
                  <Image
                    src={service.image}
                    alt={service.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-semibold text-primary">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary/70">
                    {service.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section aria-labelledby="about-cta-heading" className="bg-primary py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
            Ready to plan your next event?
          </p>
          <h2
            id="about-cta-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-cream sm:text-4xl"
          >
            Let&apos;s make your next occasion delicious.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-cream/75">
            Browse curated catering packages or create an account to start
            planning with trusted local caterers.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/packages"
              className="rounded-lg bg-gold px-6 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-[#c78b35]"
            >
              Browse Packages
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-cream/40 px-6 py-3 text-center text-sm font-semibold text-cream transition-colors hover:bg-cream/10"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
