import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { BooksCatalogView } from "@/components/books/books-catalog-view";
import { LandingSkeleton } from "@/components/landing/section-skeletons";
import { groupCatalogBooks } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";
import { listReviews } from "@/lib/reviews.server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "All Books & Editions | Sacred But Fully Known Bookstore",
  description:
    "Browse the complete catalog of printed hardcover editions and instant PDF e-books.",
};

async function LiveBooksCatalog() {
  await connection();
  const [products, reviews] = await Promise.all([
    listBookProducts(),
    listReviews().catch(() => []),
  ]);
  const books = groupCatalogBooks(products);

  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    signedIn = false;
  }

  return <BooksCatalogView books={books} reviews={reviews} signedIn={signedIn} />;
}

export default function BooksPage() {
  return (
    <Suspense fallback={<LandingSkeleton />}>
      <LiveBooksCatalog />
    </Suspense>
  );
}
