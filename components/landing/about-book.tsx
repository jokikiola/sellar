import { BookCover } from "@/components/landing/book-cover";
import { formatKindLabel, type CatalogBook } from "@/lib/products";

const defaultParagraphs = [
  "The author is a passionate storyteller whose work is rooted in the belief that every experience carries a story worth telling. With a deep appreciation for human connection, personal growth, and the complexity of everyday life, their writing explores the moments that shape us and the choices that define who we become.",
  "Writing has always been more than putting words on a page. For the author, it is a way of observing the world, asking difficult questions, exploring different perspectives, and creating something that readers can see themselves in. Their approach to storytelling combines honesty, emotion, imagination, and a strong understanding of the human experience.",
  "Through this book, the author invites readers into a world built around meaningful experiences, compelling ideas, and authentic emotion. Each chapter is an opportunity to pause, reflect, and discover something new—whether about the characters, the circumstances they encounter, or perhaps even about themselves.",
];

export function AboutBook({
  designCover = null,
  paragraphs = null,
  featuredBook = null,
}: {
  designCover?: string | null;
  paragraphs?: string[] | null;
  featuredBook?: CatalogBook | null;
}) {
  const copy = paragraphs?.length ? paragraphs : defaultParagraphs;
  const bookTitle = featuredBook?.name || "Sacred But Fully Known";
  const authorName =
    featuredBook?.authorName?.trim() ||
    (featuredBook?.familySlug === "sacred-but-fully-known" || !featuredBook
      ? "Funke Allen"
      : "Featured Author");
  const bindings = featuredBook?.formats?.length
    ? featuredBook.formats.map((format) => formatKindLabel(format.kind)).join(" & ")
    : "Hard Copy & E-Copy";

  return (
    <section
      id="about-book"
      className="relative w-full overflow-hidden border-b border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-16 sm:px-5 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-12 desk:gap-20">
          {/* Editorial Essay Column */}
          <div className="min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              <span>02 / Inside the Pages</span>
              <span className="inline-block h-px w-8 bg-[color:var(--shop-accent)]" />
              <span>Spotlight Volume</span>
            </div>

            <h2 className="mt-3 font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[40px] desk:text-[48px]">
              About &ldquo;{bookTitle}&rdquo;
            </h2>

            {/* Pull quote bar */}
            <blockquote className="mt-6 border-l-2 border-[color:var(--shop-accent)] pl-4 font-display text-[17px] leading-[1.45] italic text-[color:var(--shop-ink)] sm:mt-7 sm:pl-5 sm:text-[22px]">
              &ldquo;
              {featuredBook?.description ||
                "Every chapter is an invitation to pause, reflect, and discover what it truly means to be seen and fully known."}
              &rdquo;
            </blockquote>

            <div className="mt-8 space-y-5 text-[15px] leading-[1.8] text-[color:var(--shop-ink-soft)] sm:text-[16px]">
              {copy.map((paragraph, index) => (
                <p
                  key={`${index}-${paragraph.slice(0, 24)}`}
                  className={
                    index === 0
                      ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[44px] first-letter:leading-[0.88] first-letter:font-medium first-letter:text-[color:var(--shop-accent)] sm:first-letter:text-[52px]"
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Right Column: Monograph Specimen Card */}
          <div className="mx-auto w-full min-w-0 max-w-[380px] rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_24px_70px_rgba(12,23,38,0.07)] sm:rounded-[28px] sm:p-6 lg:mx-0">
            <div className="flex items-center justify-between border-b border-[color:var(--shop-line)] pb-3 text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
              <span>Edition Plate</span>
              <span>On Display</span>
            </div>

            <div className="my-6 flex items-center justify-center rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] py-9">
              <div className="w-[185px]">
                <BookCover
                  src={designCover}
                  width={185}
                  height={264}
                  alt={`${bookTitle} edition cover`}
                  className="h-auto w-full rounded-[4px] ring-1 ring-black/10 shadow-[-16px_24px_48px_rgba(12,23,38,0.28)]"
                />
              </div>
            </div>

            <dl className="divide-y divide-[color:var(--shop-line)] text-[13px]">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="font-medium text-[color:var(--shop-muted)]">Title</dt>
                <dd className="truncate font-semibold text-[color:var(--shop-ink)]">{bookTitle}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="font-medium text-[color:var(--shop-muted)]">Author</dt>
                <dd className="truncate font-semibold text-[color:var(--shop-ink)]">{authorName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="font-medium text-[color:var(--shop-muted)]">Bindings</dt>
                <dd className="font-semibold text-[color:var(--shop-ink)]">{bindings}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
