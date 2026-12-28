import Image from "next/image";
import type { CatalogBook } from "@/lib/products";

const defaultBioParagraphs = [
  "The author is a passionate storyteller whose work is rooted in the belief that every experience carries a story worth telling. With a deep appreciation for human connection, personal growth, and the complexity of everyday life, their writing explores the moments that shape us and the choices that define who we become.",
  "Writing has always been more than putting words on a page. For the author, it is a way of observing the world, asking difficult questions, exploring different perspectives, and creating something that readers can see themselves in.",
  "Through this book, readers are invited into a world built around meaningful experiences, compelling ideas, and authentic emotion—stories meant to linger long after the final page.",
];

export function AboutAuthor({
  featuredBook = null,
  books = [],
}: {
  featuredBook?: CatalogBook | null;
  books?: CatalogBook[];
}) {
  const isDefaultSacred =
    !featuredBook || featuredBook.familySlug === "sacred-but-fully-known";

  const authorName =
    featuredBook?.authorName?.trim() ||
    (isDefaultSacred ? "Funke Allen" : "Featured Author");

  const authorPhoto =
    featuredBook?.authorPhotoUrl || "/images/author.jpg";

  const bioParagraphs = featuredBook?.authorBio?.trim()
    ? featuredBook.authorBio
        .split(/\n{2,}|\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : defaultBioParagraphs;

  const bookTitle = featuredBook?.name || "Sacred But Fully Known";

  // Distinct authors represented across the bookstore catalog
  const catalogAuthors = Array.from(
    new Set(
      books
        .map((b) =>
          b.authorName?.trim() ||
          (b.familySlug === "sacred-but-fully-known" ? "Funke Allen" : ""),
        )
        .filter(Boolean),
    ),
  );

  return (
    <section
      id="about-author"
      className="relative w-full overflow-hidden border-b border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] px-4 py-16 sm:px-5 sm:py-24"
    >
      <div className="relative mx-auto w-full max-w-[1280px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-12 desk:grid-cols-[380px_minmax(0,1fr)] desk:gap-20">
          {/* Portrait Frame */}
          <div className="mx-auto w-full min-w-0 max-w-[360px] lg:mx-0">
            <div className="relative overflow-hidden rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-3 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:rounded-[30px] sm:p-4">
              <div className="relative h-[320px] w-full overflow-hidden rounded-[22px] sm:h-[430px]">
                {authorPhoto.startsWith("http") ? (
                  <img
                    src={authorPhoto}
                    alt={authorName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={authorPhoto}
                    alt={authorName}
                    fill
                    sizes="360px"
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-6 py-6">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-white/75 uppercase">
                    Featured Author
                  </p>
                  <p className="mt-1 font-display text-[26px] leading-tight text-white">
                    {authorName}
                  </p>
                </div>
              </div>
              <div className="mt-3.5 flex items-center justify-between px-2 pt-1 text-[12px] text-[color:var(--shop-muted)]">
                <span>Spotlight Edition</span>
                <span className="truncate font-display italic text-[color:var(--shop-ink)]">
                  {bookTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Author Essay */}
          <div className="min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              <span>03 / Spotlight Author</span>
              <span className="inline-block h-px w-8 bg-[color:var(--shop-accent)]" />
              <span>Voice Behind &ldquo;{bookTitle}&rdquo;</span>
            </div>

            <h2 className="mt-3 font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[40px] desk:text-[48px]">
              Meet {authorName}
            </h2>

            <div className="mt-7 space-y-5 text-[15px] leading-[1.8] text-[color:var(--shop-ink-soft)] sm:text-[16px]">
              {bioParagraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-5 border-t border-[color:var(--shop-line)] pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <p className="font-display text-[22px] italic text-[color:var(--shop-ink)] sm:text-[24px]">
                  {authorName}
                </p>
                <p className="text-[12px] tracking-[0.14em] text-[color:var(--shop-muted)] uppercase">
                  Author of {bookTitle}
                </p>
              </div>

              {catalogAuthors.length > 1 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase">
                    Voices in Store:
                  </span>
                  {catalogAuthors.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 py-1 text-[12px] font-medium text-[color:var(--shop-ink)]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
