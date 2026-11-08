import { ArrowLeft, ArrowUpRight, BookOpen, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { Skeleton } from "@/components/ui/skeleton";
import { legalParagraphs, legalUpdatedLabel, type LegalSlug } from "@/lib/legal";
import { getLegalPage } from "@/lib/legal.server";

const legalNav: {
  slug: LegalSlug;
  code: string;
  label: string;
  subtitle: string;
  href: string;
}[] = [
  {
    slug: "privacy",
    code: "CH. 01",
    label: "Privacy policy",
    subtitle: "Data stewardship, Paystack & cookies",
    href: "/privacy",
  },
  {
    slug: "delivery",
    code: "CH. 02",
    label: "Delivery and returns",
    subtitle: "Courier dispatch, e-copy & replacements",
    href: "/delivery",
  },
  {
    slug: "terms",
    code: "CH. 03",
    label: "Terms of use",
    subtitle: "Editions, licensing & store rules",
    href: "/terms",
  },
];

const legalMeta: Record<
  LegalSlug,
  {
    badge: string;
    deck: string;
    highlights: { label: string; value: string }[];
    clauseTitles: string[];
  }
> = {
  privacy: {
    badge: "Charter № 01 — Data & Privacy",
    deck: "How Sacred But Fully Known collects, safeguards, and uses your account, delivery, and order records.",
    highlights: [
      { label: "Payment Processor", value: "Paystack (Zero card storage)" },
      { label: "Data Infrastructure", value: "Supabase Encrypted Records" },
      { label: "Third-Party Ad Tracking", value: "None — Strictly Session Cookies" },
    ],
    clauseTitles: [
      "Scope of This Policy",
      "Information We Collect",
      "Payment Processing & Security",
      "How Your Information Is Used",
      "Storage & Courier Disclosure",
      "Account Controls & Corrections",
      "Retention & Session Cookies",
    ],
  },
  delivery: {
    badge: "Charter № 02 — Fulfilment & Returns",
    deck: "Everything to expect when ordering a printed hardbound edition or downloading an instant PDF e-copy.",
    highlights: [
      { label: "Print Fulfilment", value: "Tracked Courier to Your Address" },
      { label: "Digital E-Copy", value: "Instant Account PDF Download" },
      { label: "Damaged Copy Window", value: "7 Days for Replacement or Refund" },
    ],
    clauseTitles: [
      "Hard-Copy Address & Dispatch",
      "Pricing, Naira Settlement & Tracking",
      "Instant Digital E-Copy Delivery",
      "Damaged or Incorrect Print Copies",
      "Order Cancellations Before Dispatch",
      "Digital Download Finality",
      "Refund Settlement via Paystack",
    ],
  },
  terms: {
    badge: "Charter № 03 — Reader Agreement",
    deck: "The terms governing purchases, personal reading licenses, intellectual property, and store usage.",
    highlights: [
      { label: "Applicable Editions", value: "Hard Copy & Personal PDF E-Copy" },
      { label: "Digital License", value: "Personal, Non-Transferable Reading" },
      { label: "Governing Store", value: "Sacred But Fully Known — Lagos" },
    ],
    clauseTitles: [
      "Application of Terms",
      "Editions, Descriptions & Pricing",
      "Reader Accounts & Fulfilment",
      "Paystack Verification & Security",
      "Reading License & Copy Restrictions",
      "Copyright & Intellectual Property",
      "Remedies & Address Accuracy",
      "Policy Updates & Enquiries",
    ],
  },
};

function LegalSkeleton() {
  return (
    <div className="relative w-full bg-[color:var(--shop-bg)]">
      <section className="mx-auto max-w-[1280px] px-5 pt-28 pb-16">
        <Skeleton className="h-12 w-80" />
        <div className="mt-8 flex max-w-[760px] flex-col gap-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </section>
    </div>
  );
}

async function LegalBody({ slug }: { slug: LegalSlug }) {
  const page = await getLegalPage(slug);
  const updated = legalUpdatedLabel(page.updatedAt);
  const paragraphs = legalParagraphs(page.body);
  const meta = legalMeta[slug];

  return (
    <div className="relative w-full bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      {/* Editorial Dossier Masthead */}
      <div
        className="relative overflow-hidden border-b border-[color:var(--shop-line)]"
        style={{ backgroundImage: "var(--shop-hero-overlay)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-55"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
            backgroundSize: "6rem 6rem",
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 35%, black 30%, transparent 100%)",
          }}
          aria-hidden
        />

        <HeaderNav />

        <div className="relative mx-auto max-w-[1280px] px-4 pt-6 pb-12 sm:px-5 sm:pt-8 sm:pb-16 desk:pt-32">
          {/* Top Dossier Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[color:var(--shop-line)] py-3 text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[color:var(--shop-ink)] transition-colors hover:text-[color:var(--shop-accent)]"
            >
              <ArrowLeft size={13} />
              <span>Return to Bookshop</span>
            </Link>
            <span>{meta.badge}</span>
            <span>{updated ? `Revised ${updated}` : "2026 Store Edition"}</span>
          </div>

          <div className="mt-10 grid items-end gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
                Bookshop Legal Dossier
              </p>
              <h1 className="mt-3 font-display text-[44px] leading-[0.98] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[60px] desk:text-[68px]">
                {page.title}
              </h1>
            </div>
            <p className="max-w-[32rem] text-[16px] leading-[1.68] text-[color:var(--shop-ink-soft)] lg:ml-auto">
              {meta.deck}
            </p>
          </div>

          {/* At-a-glance Charter Strip */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {meta.highlights.map((item, idx) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-4 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]/90 px-5 py-4 shadow-[0_10px_30px_rgba(22,19,16,0.04)]"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
                    0{idx + 1} / {item.label}
                  </p>
                  <p className="mt-1 font-display text-[17px] font-medium text-[color:var(--shop-ink)]">
                    {item.value}
                  </p>
                </div>
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-accent)]">
                  {idx === 0 ? (
                    <ShieldCheck size={15} />
                  ) : idx === 1 ? (
                    <Truck size={15} />
                  ) : (
                    <BookOpen size={15} />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Dossier Body */}
      <section className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-14 desk:grid-cols-[310px_minmax(0,1fr)] desk:gap-16 desk:py-20">
        {/* Left Sticky Dossier Index */}
        <aside className="flex flex-col gap-6 desk:sticky desk:top-28 desk:self-start">
          <div className="rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_16px_44px_rgba(22,19,16,0.04)]">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
              Store Charters
            </p>
            <nav className="mt-4 flex flex-col gap-2">
              {legalNav.map((item) => {
                const active = item.slug === slug;
                return (
                  <Link
                    key={item.slug}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "group flex flex-col rounded-[16px] border border-[color:var(--shop-accent)] bg-[color:var(--shop-accent-soft)] px-4 py-3 transition-colors"
                        : "group flex flex-col rounded-[16px] border border-transparent px-4 py-3 transition-colors hover:border-[color:var(--shop-line)] hover:bg-[color:var(--shop-bg)]"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
                        {item.code}
                      </span>
                      <ArrowUpRight
                        size={14}
                        className={
                          active
                            ? "text-[color:var(--shop-accent)]"
                            : "text-[color:var(--shop-muted)] opacity-0 transition-opacity group-hover:opacity-100"
                        }
                      />
                    </div>
                    <span className="mt-0.5 font-display text-[17px] font-medium text-[color:var(--shop-ink)]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 text-[12px] text-[color:var(--shop-muted)]">
                      {item.subtitle}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Reader Assistance Card */}
          <div className="rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
              Reader Desk
            </p>
            <p className="mt-2 font-display text-[20px] leading-[1.2] text-[color:var(--shop-ink)]">
              Need help with an order or policy question?
            </p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
              Reach our Lagos desk directly for address updates, damaged print replacements, or
              e-copy assistance.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[color:var(--shop-accent)] hover:underline"
            >
              <span>Contact the bookshop</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </aside>

        {/* Right Editorial Clauses */}
        <article className="rounded-[32px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 shadow-[0_24px_70px_rgba(22,19,16,0.05)] sm:p-10 desk:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--shop-line)] pb-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-muted)] uppercase">
                Official Store Document
              </p>
              <p className="mt-1 font-display text-[22px] text-[color:var(--shop-ink)]">
                Sacred But Fully Known — Reader Charter
              </p>
            </div>
            <span className="rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3.5 py-1.5 text-[12px] font-medium text-[color:var(--shop-muted)]">
              {paragraphs.length} Clauses
            </span>
          </div>

          <div className="divide-y divide-[color:var(--shop-line)]">
            {paragraphs.map((paragraph, index) => {
              const looksLikeHeading =
                paragraph.length < 80 && !paragraph.endsWith(".") && !paragraph.includes(",");
              const clauseTitle =
                meta.clauseTitles[index] ?? `Clause 0${index + 1}`;

              if (looksLikeHeading) {
                return (
                  <div key={paragraph.slice(0, 48)} className="py-6 first:pt-6">
                    <h2 className="font-display text-[24px] tracking-[-0.02em] text-[color:var(--shop-ink)]">
                      {paragraph}
                    </h2>
                  </div>
                );
              }

              return (
                <div
                  key={`${index}-${paragraph.slice(0, 36)}`}
                  className="grid gap-3 py-7 sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-8"
                >
                  <div className="flex flex-col">
                    <span className="font-display text-[13px] italic text-[color:var(--shop-accent)]">
                      § 0{index + 1}
                    </span>
                    <h2 className="mt-0.5 font-display text-[17px] font-medium leading-[1.3] text-[color:var(--shop-ink)]">
                      {clauseTitle}
                    </h2>
                  </div>
                  <p className="m-0 text-[15.5px] leading-[1.8] text-[color:var(--shop-ink-soft)] sm:text-[16px]">
                    {paragraph}
                  </p>
                </div>
              );
            })}
          </div>
        </article>
      </section>
      <Footer />
    </div>
  );
}

export function LegalDocument({ slug }: { slug: LegalSlug }) {
  return (
    <Suspense fallback={<LegalSkeleton />}>
      <LegalBody slug={slug} />
    </Suspense>
  );
}
