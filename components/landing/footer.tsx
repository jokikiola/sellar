import Link from "next/link";

const storeLinks = [
  { href: "/books", label: "All Books" },
  { href: "/#about-book", label: "About the Book" },
  { href: "/#about-author", label: "About the Author" },
  { href: "/#faqs", label: "FAQs" },
  { href: "/contact", label: "Contact the Desk" },
] as const;

const policyLinks = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/delivery", label: "Delivery and returns" },
  { href: "/terms", label: "Terms of use" },
] as const;

export function Footer() {
  return (
    <footer className="relative w-full overflow-hidden border-t border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] px-4 py-14 sm:px-5 sm:py-20">
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-10 sm:gap-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr]">
          {/* Colophon Brand Column */}
          <div className="min-w-0 sm:col-span-2 md:col-span-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              <span>Independent Imprint</span>
            </div>
            <p className="mt-2 font-display text-[26px] leading-[1.08] tracking-[-0.02em] text-[color:var(--shop-ink)] sm:text-[30px]">
              Sacred But Fully Known
            </p>
            <p className="mt-3 max-w-[26rem] text-[14.5px] leading-[1.65] text-[color:var(--shop-muted)]">
              A contemporary bookshop and literary house dedicated to stories of faith, identity,
              and becoming fully known.
            </p>
          </div>

          {/* Reading Room Navigation */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
              Reading Room
            </p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {storeLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[14px] text-[color:var(--shop-ink-soft)] transition-colors hover:text-[color:var(--shop-accent)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Charter */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
              Store Policies
            </p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[14px] text-[color:var(--shop-ink-soft)] transition-colors hover:text-[color:var(--shop-accent)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dispatch & Location */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
              Bookshop Desk
            </p>
            <div className="mt-4 space-y-2 text-[14px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
              <p className="font-semibold text-[color:var(--shop-ink)]">Lagos, Nigeria</p>
              <p>358 Herbert Macaulay Way, Yaba, Lagos</p>
              <p className="pt-1 text-[12.5px] text-[color:var(--shop-muted)]">
                Payments secured by Paystack • Nationwide Print Dispatch &amp; Instant PDF Delivery
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[color:var(--shop-line)] pt-6 text-[13px] text-[color:var(--shop-muted)] sm:flex-row sm:items-center">
          <p>© 2026 Sacred But Fully Known. All rights reserved.</p>
          <p className="font-display italic">Independent Bookstore — Printed &amp; Digital Editions</p>
        </div>
      </div>
    </footer>
  );
}
