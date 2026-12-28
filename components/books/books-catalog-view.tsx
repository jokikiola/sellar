"use client";

import { ArrowUpRight, Bookmark, BookOpen, FileText, Search, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BookCover } from "@/components/landing/book-cover";
import { CtaLink } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { BookColorSync } from "@/components/theme/book-color-sync";
import { formatNgn } from "@/lib/money";
import { formatKindLabel, type CatalogBook } from "@/lib/products";
import { averageRating, isReviewForBook, type BookReview } from "@/lib/reviews";
import { cn } from "@/lib/utils";

type FormatFilter = "all" | "hard_copy" | "e_copy";

export function BooksCatalogView({
  books,
  reviews = [],
  signedIn = false,
}: {
  books: CatalogBook[];
  reviews?: BookReview[];
  signedIn?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [authorFilter, setAuthorFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState<FormatFilter>("all");

  const featuredBook = useMemo(
    () => books.find((book) => book.isDisplay) ?? books[0] ?? null,
    [books],
  );

  const authors = useMemo(() => {
    const names = books
      .map((book) => book.authorName?.trim() || "")
      .filter(Boolean);
    return Array.from(new Set(names));
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (authorFilter !== "all" && (book.authorName?.trim() || "") !== authorFilter) {
        return false;
      }
      if (
        formatFilter !== "all" &&
        !book.formats.some((format) => format.kind === formatFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = `${book.name} ${book.authorName ?? ""} ${book.description}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [books, query, authorFilter, formatFilter]);

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <BookColorSync
        coverUrl={featuredBook?.frontCoverUrl || featuredBook?.designCoverUrl || null}
      />

      {/* Editorial Catalog Masthead */}
      <section
        className="relative isolate w-full overflow-hidden border-b border-[color:var(--shop-line)]"
        style={{ backgroundImage: "var(--shop-hero-overlay)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
            backgroundSize: "6rem 6rem",
            maskImage: "radial-gradient(ellipse 85% 75% at 50% 35%, black 30%, transparent 100%)",
          }}
          aria-hidden
        />
        <HeaderNav variant={signedIn ? "signedIn" : "unsigned"} tone="hero" />

        <div className="relative z-[1] mx-auto w-full max-w-[1280px] px-4 pt-24 pb-12 sm:px-5 sm:pt-28 sm:pb-16 desk:pt-32">
          <div className="flex flex-col gap-2 border-y border-[color:var(--shop-line)] py-3 text-[10px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:text-[11px] sm:tracking-[0.18em]">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2">
              <Link href={signedIn ? "/home" : "/"} className="text-[color:var(--shop-accent)] hover:underline">
                Home
              </Link>
              <span>/</span>
              <span className="text-[color:var(--shop-ink)]">All Books</span>
            </nav>
            <span>
              {books.length} {books.length === 1 ? "Title" : "Titles"} •{" "}
              {authors.length || 1} {authors.length === 1 ? "Author" : "Authors"} in Store
            </span>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-[44rem] min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-accent)] uppercase">
                <Bookmark size={12} className="shrink-0" />
                <span>Complete Bookstore Catalog</span>
              </div>
              <h1 className="mt-4 font-display text-[34px] leading-[1.04] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[48px] desk:text-[58px]">
                All Books &amp; Editions
              </h1>
              <p className="mt-4 text-[15px] leading-[1.7] text-[color:var(--shop-ink-soft)] sm:text-[16.5px]">
                Explore every volume published across our bookstore shelf. Filter by author or format,
                inspect full synopses and reader reviews, and order your printed hardcover or instant
                PDF e-copy.
              </p>
            </div>

            {/* Search + Format filter controls */}
            <div className="flex w-full flex-col gap-3 sm:max-w-[420px]">
              <label className="relative flex items-center">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-4 text-[color:var(--shop-muted)]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by book title, author, or theme..."
                  className="h-12 w-full rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] pr-4 pl-11 text-[14px] text-[color:var(--shop-ink)] outline-none placeholder:text-[color:var(--shop-muted)] focus:border-[color:var(--shop-accent)]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ["all", "All Editions"],
                    ["hard_copy", "Hard Copy"],
                    ["e_copy", "PDF E-Copy"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFormatFilter(value)}
                    className={cn(
                      "cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors",
                      formatFilter === value
                        ? "bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)]"
                        : "border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink-soft)] hover:text-[color:var(--shop-ink)]",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {authors.length > 1 ? (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[color:var(--shop-line)] pt-5">
              <span className="mr-1 text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase">
                Authors:
              </span>
              <button
                type="button"
                onClick={() => setAuthorFilter("all")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
                  authorFilter === "all"
                    ? "bg-[color:var(--shop-accent-soft)] font-semibold text-[color:var(--shop-accent)]"
                    : "border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink-soft)]",
                )}
              >
                All Authors
              </button>
              {authors.map((author) => (
                <button
                  key={author}
                  type="button"
                  onClick={() => setAuthorFilter(author)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
                    authorFilter === author
                      ? "bg-[color:var(--shop-accent-soft)] font-semibold text-[color:var(--shop-accent)]"
                      : "border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink-soft)]",
                  )}
                >
                  {author}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Catalog Grid */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-12 sm:px-5 sm:py-16">
        {filteredBooks.length === 0 ? (
          <div className="rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 py-16 text-center">
            <p className="font-display text-[24px] text-[color:var(--shop-ink)]">
              No matching books found
            </p>
            <p className="mt-2 text-[14.5px] text-[color:var(--shop-muted)]">
              Try clearing your search or selecting a different filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setAuthorFilter("all");
                setFormatFilter("all");
              }}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full bg-[color:var(--shop-accent)] px-5 py-2.5 text-[13px] font-semibold text-[color:var(--shop-accent-contrast)]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {filteredBooks.map((book, index) => {
              const prices = book.formats.map((format) => format.priceKobo);
              const samePrice = prices.every((price) => price === book.fromPriceKobo);
              const hasHard = book.formats.some((format) => format.kind === "hard_copy");
              const hasEbook = book.formats.some((format) => format.kind === "e_copy");
              const primaryProduct = book.formats[0] ?? null;
              const bookReviews = primaryProduct
                ? reviews.filter((r) => isReviewForBook(r, primaryProduct))
                : [];
              const rating = bookReviews.length > 0 ? averageRating(bookReviews) : null;

              return (
                <article
                  key={book.familySlug}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4 shadow-[0_20px_60px_rgba(22,19,16,0.05)] transition-all duration-500 hover:-translate-y-1 hover:border-[color:var(--shop-accent)]/40 hover:shadow-[0_30px_80px_rgba(22,19,16,0.1)] sm:flex-row sm:items-stretch sm:gap-7 sm:rounded-[28px] sm:p-7"
                >
                  {/* Cover Plinth */}
                  <Link
                    href={`/book-details?slug=${book.familySlug}`}
                    className="relative flex min-h-[220px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-[color:var(--shop-line)] bg-[linear-gradient(160deg,var(--shop-bg-deep)_0%,var(--shop-surface-muted)_100%)] px-6 py-7 sm:min-h-[260px] sm:w-[215px] sm:px-8 sm:py-8"
                  >
                    <span className="absolute top-3.5 left-4 font-display text-[12px] italic text-[color:var(--shop-muted)]">
                      № 0{index + 1}
                    </span>
                    {book.isDisplay ? (
                      <span className="absolute top-3.5 right-3.5 rounded-full bg-[color:var(--shop-accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[color:var(--shop-accent)] uppercase">
                        Featured
                      </span>
                    ) : null}

                    <div className="relative z-[1] w-[136px] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-[1.04] group-hover:rotate-[-2deg]">
                      <BookCover
                        src={book.designCoverUrl || book.frontCoverUrl}
                        width={140}
                        height={200}
                        alt={book.name}
                        className="h-auto w-full rounded-[3px] shadow-[-14px_20px_36px_rgba(22,19,16,0.28)] ring-1 ring-black/10"
                      />
                    </div>
                  </Link>

                  {/* Book Metadata & Formats */}
                  <div className="mt-5 flex min-w-0 flex-1 flex-col justify-between sm:mt-0">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
                          {book.authorName || "Bookstore Edition"}
                        </span>
                        {rating !== null ? (
                          <>
                            <span className="text-[color:var(--shop-line)]">•</span>
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[color:var(--shop-ink)]">
                              <Star size={12} className="fill-[#f4c542] text-[#f4c542]" />
                              {rating.toFixed(1)}
                              <span className="font-normal text-[color:var(--shop-muted)]">
                                ({bookReviews.length})
                              </span>
                            </span>
                          </>
                        ) : null}
                      </div>

                      <Link href={`/book-details?slug=${book.familySlug}`} className="block">
                        <h2 className="mt-2 font-display text-[24px] leading-[1.14] tracking-[-0.02em] text-[color:var(--shop-ink)] transition-colors group-hover:text-[color:var(--shop-accent)] sm:text-[30px]">
                          {book.name}
                        </h2>
                      </Link>

                      <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-[1.65] text-[color:var(--shop-ink-soft)]">
                        {book.description}
                      </p>

                      {/* Format price pills */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {hasHard ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3 py-1 text-[11.5px] font-medium text-[color:var(--shop-ink-soft)]">
                            <BookOpen size={12} className="text-[color:var(--shop-accent)]" />
                            {formatKindLabel("hard_copy")}
                          </span>
                        ) : null}
                        {hasEbook ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3 py-1 text-[11.5px] font-medium text-[color:var(--shop-ink-soft)]">
                            <FileText size={12} className="text-[color:var(--shop-accent)]" />
                            {formatKindLabel("e_copy")}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-4 border-t border-[color:var(--shop-line)] pt-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase">
                          {samePrice ? "Edition Price" : "Starting From"}
                        </p>
                        <p className="mt-0.5 font-display text-[22px] font-medium tracking-[-0.02em] text-[color:var(--shop-ink)]">
                          {formatNgn(book.fromPriceKobo)}
                        </p>
                      </div>

                      <CtaLink
                        href={`/book-details?slug=${book.familySlug}`}
                        variant="outline"
                        className="h-11 w-full px-5 text-[13.5px] sm:w-auto"
                      >
                        <span>View details</span>
                        <ArrowUpRight size={15} className="shrink-0" />
                      </CtaLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
