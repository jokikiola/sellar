import { connection } from "next/server";
import { Suspense } from "react";
import { AboutAuthor } from "@/components/landing/about-author";
import { AboutBook } from "@/components/landing/about-book";
import { BookFormats } from "@/components/landing/book-formats";
import { Faq } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { LandingSkeleton } from "@/components/landing/section-skeletons";
import { BookColorSync } from "@/components/theme/book-color-sync";
import { catalogCovers, displayAbout, groupCatalogBooks } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";

type LandingPageProps = {
  signedIn?: boolean;
};

async function LiveLanding({ signedIn }: { signedIn: boolean }) {
  await connection();
  const products = await listBookProducts();
  const books = groupCatalogBooks(products);
  const featuredBook = books.find((book) => book.isDisplay) ?? books[0] ?? null;
  const covers = catalogCovers(products);

  const frontCover = featuredBook?.frontCoverUrl || covers.front;
  const backCover = featuredBook?.backCoverUrl || covers.back;
  const designCover = featuredBook?.designCoverUrl || featuredBook?.frontCoverUrl || covers.design;

  const aboutParagraphs = featuredBook?.about?.trim()
    ? featuredBook.about
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : displayAbout(products.find((product) => product.isDisplay) ?? null);

  return (
    <>
      <BookColorSync coverUrl={frontCover || designCover} />
      <Hero
        signedIn={signedIn}
        frontCover={frontCover}
        backCover={backCover}
        featuredBook={featuredBook}
        totalTitles={books.length}
      />
      <BookFormats signedIn={signedIn} />
      <AboutBook
        designCover={designCover}
        paragraphs={aboutParagraphs}
        featuredBook={featuredBook}
      />
      <AboutAuthor featuredBook={featuredBook} books={books} />
      <Faq />
      <Footer />
    </>
  );
}

export function LandingPage({ signedIn = false }: LandingPageProps) {
  return (
    <div className="relative w-full bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <Suspense fallback={<LandingSkeleton />}>
        <LiveLanding signedIn={signedIn} />
      </Suspense>
    </div>
  );
}
