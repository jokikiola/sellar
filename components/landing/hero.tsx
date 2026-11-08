import { ArrowUpRight, Bookmark, BookOpen, Truck } from "lucide-react";
import { BookCover } from "@/components/landing/book-cover";
import { CtaLink } from "@/components/landing/cta-button";
import { HeaderNav } from "@/components/landing/header-nav";
import type { CatalogBook } from "@/lib/products";

type HeroProps = {
  signedIn?: boolean;
  frontCover?: string | null;
  backCover?: string | null;
  featuredBook?: CatalogBook | null;
  totalTitles?: number;
};

export function Hero({
  signedIn = false,
  frontCover = null,
  backCover = null,
  featuredBook = null,
  totalTitles = 1,
}: HeroProps) {
  const featuredTitle = featuredBook?.name || "Sacred But Fully Known";
  const featuredSlug = featuredBook?.familySlug || "sacred-but-fully-known";
  const featuredAuthor =
    featuredBook?.authorName?.trim() ||
    (featuredSlug === "sacred-but-fully-known" ? "Funke Allen" : "Featured Author");

  return (
    <section
      className="relative isolate w-full overflow-hidden border-b border-[color:var(--shop-line)]"
      style={{ backgroundImage: "var(--shop-hero-overlay)" }}
    >
      {/* Architectural editorial background lines & book-synced ambient light */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
          backgroundSize: "7rem 7rem",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 35%, black 35%, transparent 100%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-32 right-[8%] h-[420px] w-[420px] rounded-full opacity-45 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--shop-brass), transparent 70%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-[5%] h-[360px] w-[360px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--shop-accent), transparent 70%)" }}
        aria-hidden
      />

      <HeaderNav variant={signedIn ? "signedIn" : "unsigned"} tone="hero" />

      <div className="relative z-[1] mx-auto flex w-full max-w-[1280px] flex-col px-4 pt-24 pb-12 sm:px-5 sm:pt-28 sm:pb-16 desk:pt-32 desk:pb-20">
        {/* Top editorial bookstore bar */}
        <div className="animate-rise flex flex-col gap-2 border-y border-[color:var(--shop-line)] py-3 text-[10px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:text-[11px] sm:tracking-[0.18em]">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-block size-1.5 shrink-0 rounded-full bg-[color:var(--shop-accent)]" />
            <span className="min-w-0 leading-snug">Independent Literary House &amp; Bookstore</span>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <span>Multi-Author Catalog</span>
            <span className="text-[color:var(--shop-line)]">/</span>
            <span>Hardbound &amp; Instant Digital Editions</span>
          </div>
          <span className="sm:text-right">
            {totalTitles} {totalTitles === 1 ? "Title" : "Titles"} in Catalog
          </span>
        </div>

        {/* Main Asymmetric Editorial Showcase */}
        <div className="mt-8 grid w-full grid-cols-1 items-center gap-10 sm:mt-10 sm:gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] desk:mt-14 desk:gap-16">
          {/* Left Column: Literary Typography & Bookstore Story */}
          <div className="flex min-w-0 w-full flex-col items-start">
            <div className="animate-rise inline-flex max-w-full items-center gap-2 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[color:var(--shop-accent)] uppercase shadow-[0_4px_16px_rgba(12,23,38,0.05)] sm:px-3.5 sm:text-[12px] sm:tracking-[0.14em]">
              <Bookmark size={13} className="shrink-0" />
              <span className="min-w-0 leading-snug">Curated Bookstore &amp; Reading Room</span>
            </div>

            <h1 className="animate-rise-delay mt-5 w-full font-display text-[34px] leading-[1.02] font-normal tracking-[-0.035em] text-[color:var(--shop-ink)] sm:mt-6 sm:text-[56px] sm:leading-[0.96] desk:text-[76px]">
              A modern bookstore for{" "}
              <span className="italic font-light text-[color:var(--shop-accent)]">
                stories that stay
              </span>{" "}
              with you.
            </h1>

            <p className="animate-rise-delay-2 mt-5 max-w-[36rem] text-[15px] leading-[1.7] text-[color:var(--shop-ink-soft)] sm:mt-6 sm:text-[18px]">
              Discover inspiring titles from our authors—spanning faith, identity, leadership, and
              human connection. Every book on our shelf is available as a physical print edition
              delivered to your doorstep or an instant PDF e-copy.
            </p>

            <div className="animate-rise-delay-2 mt-7 flex w-full flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <CtaLink href="/books" className="w-full sm:w-auto">
                <span>Browse All Books</span>
                <ArrowUpRight size={17} className="shrink-0" />
              </CtaLink>
              <CtaLink href={`/book-details?slug=${featuredSlug}`} variant="outline" className="w-full sm:w-auto">
                Featured: {featuredTitle}
              </CtaLink>
            </div>

            {/* Editorial Metrics / Bookshop Promises */}
            <div className="animate-rise-delay-2 mt-12 grid w-full grid-cols-1 gap-4 border-t border-[color:var(--shop-line)] pt-7 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
                  <BookOpen size={15} />
                </span>
                <div>
                  <p className="font-display text-[15px] font-medium text-[color:var(--shop-ink)]">
                    Dual Editions
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[color:var(--shop-muted)]">
                    Print hard copy &amp; instant PDF e-copy for every title.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
                  <Truck size={15} />
                </span>
                <div>
                  <p className="font-display text-[15px] font-medium text-[color:var(--shop-ink)]">
                    Doorstep Dispatch
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[color:var(--shop-muted)]">
                    Tracked courier delivery nationwide across Nigeria.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] font-display text-[12px] font-semibold text-[color:var(--shop-accent)]">
                  01
                </span>
                <div>
                  <p className="font-display text-[15px] font-medium text-[color:var(--shop-ink)]">
                    Direct Catalog
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[color:var(--shop-muted)]">
                    New releases published directly by our bookstore desk.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Arch Plinth & Book Exhibition */}
          <div className="relative mx-auto w-full min-w-0 max-w-[460px] lg:mx-0 lg:ml-auto">
            <div className="relative overflow-hidden rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4 shadow-[0_30px_90px_rgba(12,23,38,0.1)] sm:rounded-[32px] sm:p-8">
              {/* Top card header */}
              <div className="flex items-center justify-between gap-3 border-b border-[color:var(--shop-line)] pb-4 text-[10px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase sm:text-[11px] sm:tracking-[0.16em]">
                <span>Spotlight Selection</span>
                <span className="text-[color:var(--shop-accent)]">On Display</span>
              </div>

              {/* Arch backdrop + floating covers */}
              <div className="relative mt-5 flex min-h-[280px] items-center justify-center overflow-hidden rounded-t-[140px] rounded-b-[20px] border border-[color:var(--shop-line)] bg-[linear-gradient(180deg,var(--shop-bg-deep)_0%,var(--shop-surface-muted)_100%)] px-4 py-8 sm:mt-6 sm:min-h-[340px] sm:rounded-t-[180px] sm:px-6 sm:py-10">
                <div
                  className="pointer-events-none absolute inset-x-8 top-6 h-40 rounded-full opacity-50 blur-2xl"
                  style={{ background: "radial-gradient(circle, var(--shop-brass), transparent 70%)" }}
                  aria-hidden
                />

                <div className="animate-float relative flex w-full max-w-full items-end justify-center">
                  {/* Front Cover */}
                  <div className="relative z-[2] w-[42%] max-w-[180px] -rotate-3 overflow-hidden rounded-[4px] ring-1 ring-black/10 transition-transform duration-500 hover:rotate-0 sm:w-[200px] sm:max-w-none shadow-[-18px_28px_50px_rgba(12,23,38,0.32)]">
                    <BookCover
                      src={frontCover}
                      width={210}
                      height={300}
                      alt={`${featuredTitle} front cover`}
                      className="h-auto w-full"
                    />
                  </div>

                  {/* Back Cover */}
                  {backCover ? (
                    <div className="relative z-[1] -ml-8 w-[36%] max-w-[150px] translate-y-4 rotate-6 overflow-hidden rounded-[4px] opacity-95 ring-1 ring-black/10 sm:-ml-10 sm:w-[168px] sm:max-w-none shadow-[16px_24px_44px_rgba(12,23,38,0.26)]">
                      <BookCover
                        src={backCover}
                        width={175}
                        height={250}
                        alt={`${featuredTitle} back cover`}
                        className="h-auto w-full"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Plinth caption */}
              <div className="mt-5 flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
                    By {featuredAuthor}
                  </p>
                  <p className="mt-0.5 truncate font-display text-[18px] tracking-[-0.02em] text-[color:var(--shop-ink)] sm:text-[20px]">
                    {featuredTitle}
                  </p>
                </div>
                <a
                  href={`/book-details?slug=${featuredSlug}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-2.5 text-[12px] font-semibold text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)] hover:text-[color:var(--shop-accent)] sm:w-auto sm:shrink-0 sm:py-2"
                >
                  <span>View Book</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
