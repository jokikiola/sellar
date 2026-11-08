import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookCover } from "@/components/landing/book-cover";
import { CtaLink } from "@/components/landing/cta-button";
import { FormatsSkeleton } from "@/components/landing/section-skeletons";
import { formatNgn } from "@/lib/money";
import { formatKindLabel, groupCatalogBooks, type CatalogBook } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";

function FormatGrid({ books }: { books: CatalogBook[] }) {
  return (
    <section
      id="formats"
      className="relative w-full overflow-hidden border-b border-[color:var(--shop-line)] px-4 py-16 sm:px-5 sm:py-24"
      style={{ backgroundImage: "var(--shop-shelf)" }}
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 sm:gap-12">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[color:var(--shop-line)] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-[38rem] min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              <span>01 / Curated Shelf</span>
              <span className="inline-block h-px w-8 bg-[color:var(--shop-accent)]" />
              <span>Current Catalog</span>
            </div>
            <h2 className="mt-3 font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[40px] desk:text-[48px]">
              Collected Works &amp; Editions
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <p className="max-w-[28rem] text-[15px] leading-[1.65] text-[color:var(--shop-muted)] lg:text-right">
              Every volume on our shelf is available in a tactile printed edition and an instant digital
              reading copy. Select a title to inspect formats, synopses, and delivery options.
            </p>
            <CtaLink href="/books" variant="outline" className="h-11 w-full px-5 text-[13.5px] sm:w-auto">
              <span>View all books ({books.length})</span>
              <ArrowUpRight size={15} className="shrink-0" />
            </CtaLink>
          </div>
        </div>

        {/* Bookstore Showcase Grid */}
        <div className="grid w-full grid-cols-1 gap-7 md:grid-cols-2">
          {books.map((book, index) => {
            const prices = book.formats.map((format) => format.priceKobo);
            const samePrice = prices.every((price) => price === book.fromPriceKobo);
            const hasHard = book.formats.some((format) => format.kind === "hard_copy");
            const hasEbook = book.formats.some((format) => format.kind === "e_copy");

            return (
              <article
                key={book.familySlug}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4 shadow-[0_20px_60px_rgba(22,19,16,0.05)] transition-all duration-500 hover:-translate-y-1 hover:border-[color:var(--shop-accent)]/40 hover:shadow-[0_30px_80px_rgba(22,19,16,0.1)] sm:rounded-[28px] sm:flex-row sm:items-stretch sm:gap-7 sm:p-7"
              >
                {/* Book Plinth Stage */}
                <div className="relative flex min-h-[220px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-[color:var(--shop-line)] bg-[linear-gradient(160deg,var(--shop-bg-deep)_0%,var(--shop-surface-muted)_100%)] px-6 py-7 sm:min-h-[260px] sm:w-[215px] sm:px-8 sm:py-8">
                  <span className="absolute top-3.5 left-4 font-display text-[12px] italic text-[color:var(--shop-muted)]">
                    № 0{index + 1}
                  </span>
                  {book.isDisplay ? (
                    <span className="absolute top-3.5 right-3.5 rounded-full bg-[color:var(--shop-accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[color:var(--shop-accent)] uppercase">
                      Featured
                    </span>
                  ) : null}

                  <div className="relative z-[1] w-[136px] transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-[-2deg] group-hover:scale-[1.04]">
                    <BookCover
                      src={book.designCoverUrl || book.frontCoverUrl}
                      width={140}
                      height={200}
                      alt={book.name}
                      className="h-auto w-full rounded-[3px] ring-1 ring-black/10 shadow-[-14px_20px_36px_rgba(22,19,16,0.28)]"
                    />
                  </div>
                </div>

                {/* Editorial Book Details */}
                <div className="mt-5 flex min-w-0 flex-1 flex-col justify-between sm:mt-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
                        {book.authorName || "Bookstore Edition"}
                      </span>
                      <span className="text-[color:var(--shop-line)]">•</span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {hasHard ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[color:var(--shop-ink-soft)]">
                            <BookOpen size={11} />
                            {formatKindLabel("hard_copy")}
                          </span>
                        ) : null}
                        {hasEbook ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[color:var(--shop-ink-soft)]">
                            <FileText size={11} />
                            {formatKindLabel("e_copy")}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <h3 className="mt-2.5 font-display text-[24px] leading-[1.15] tracking-[-0.02em] text-[color:var(--shop-ink)] sm:text-[30px]">
                      {book.name}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-[14.5px] leading-[1.65] text-[color:var(--shop-ink-soft)]">
                      {book.description}
                    </p>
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
      </div>
    </section>
  );
}

async function LiveFormats() {
  await connection();
  const products = await listBookProducts();
  return <FormatGrid books={groupCatalogBooks(products)} />;
}

export function BookFormats(_props: { signedIn?: boolean } = {}) {
  return (
    <Suspense fallback={<FormatsSkeleton />}>
      <LiveFormats />
    </Suspense>
  );
}
