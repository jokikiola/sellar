import { Suspense } from "react";
import type { Metadata } from "next";
import { BookDetailsView } from "@/components/book-details/book-details-view";
import { LandingSkeleton } from "@/components/landing/section-skeletons";
import { latestDeliveryAddress } from "@/lib/orders.server";
import { areSameBook, bookFamilyKey, catalogCovers, displayAbout, getCleanBookTitle } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";
import { listReviews } from "@/lib/reviews.server";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string; order?: string }>;
}): Promise<Metadata> {
  const { slug, format } = await searchParams;
  const targetSlug = slug || format;
  const products = await listBookProducts().catch(() => []);
  const product =
    products.find((p) => p.slug === targetSlug || p.familySlug === targetSlug || bookFamilyKey(p) === targetSlug) ||
    products[0];

  const bookTitle = product ? getCleanBookTitle(product.name, product.slug) : "Book Details";
  const author = product?.authorName ? ` by ${product.authorName}` : "";

  return {
    title: `${bookTitle}${author} | Details & Order`,
    description:
      product?.description ||
      `Discover more about ${bookTitle}. Read the full book synopsis, author biography, reader reviews, and place your order.`,
  };
}

async function BookDetailsGate({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string; order?: string }>;
}) {
  const { slug: querySlug, format, order } = await searchParams;
  const targetSlug = querySlug || format;
  const [products, reviews] = await Promise.all([
    listBookProducts(),
    listReviews().catch(() => []),
  ]);
  const selectedProduct =
    products.find(
      (product) =>
        product.slug === targetSlug ||
        product.familySlug === targetSlug ||
        bookFamilyKey(product) === targetSlug,
    ) ||
    (targetSlug
      ? products.find((product) => product.slug.toLowerCase() === targetSlug.toLowerCase())
      : null) ||
    products.find((product) => product.isDisplay) ||
    products[0];
  const slug = selectedProduct?.slug ?? "hard-copy";
  const selectedBookFormats = products.filter((product) => areSameBook(product, selectedProduct));
  const covers = catalogCovers(selectedBookFormats.length ? selectedBookFormats : products);

  let signedIn = false;
  let previous = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
    if (signedIn) {
      previous = await latestDeliveryAddress();
    }
  } catch {
    signedIn = false;
  }

  return (
    <BookDetailsView
      key={slug}
      products={products}
      selectedSlug={slug}
      covers={covers}
      paragraphs={displayAbout(selectedProduct)}
      previous={previous}
      signedIn={signedIn}
      initialOrderOpen={order === "open"}
      reviews={reviews}
    />
  );
}

export default function BookDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string; order?: string }>;
}) {
  return (
    <Suspense fallback={<LandingSkeleton />}>
      <BookDetailsGate searchParams={searchParams} />
    </Suspense>
  );
}
