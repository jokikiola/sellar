import { Suspense } from "react";
import type { Metadata } from "next";
import { BookDetailsView } from "@/components/book-details/book-details-view";
import { LandingSkeleton } from "@/components/landing/section-skeletons";
import { latestDeliveryAddress } from "@/lib/orders.server";
import { catalogCovers, displayAbout } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string }>;
}): Promise<Metadata> {
  const { slug: querySlug, format } = await searchParams;
  const targetSlug = querySlug || format;
  const products = await listBookProducts().catch(() => []);
  const product = products.find((p) => p.slug === targetSlug) || products[0];
  const title = product?.name || "Book";
  return {
    title: `Place Your Order | ${title}`,
    description: `Enter your delivery address and complete your order for ${title}.`,
  };
}

async function PlaceOrderContent({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string; edit?: string; order?: string }>;
}) {
  const { slug: querySlug, format, edit, order } = await searchParams;
  const targetSlug = querySlug || format;
  const slug = targetSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(targetSlug) ? targetSlug : "hard-copy";
  const orderId =
    order && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(order)
      ? order
      : null;

  const products = await listBookProducts();
  const covers = catalogCovers(products);
  const selectedProduct =
    products.find((product) => product.slug === slug) ||
    products.find((product) => product.isDisplay) ||
    products[0];

  let signedIn = false;
  let previous = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
    if (signedIn && slug !== "e-copy") {
      previous = await latestDeliveryAddress();
    }
  } catch {
    signedIn = false;
  }

  return (
    <BookDetailsView
      products={products}
      selectedSlug={slug}
      covers={covers}
      paragraphs={displayAbout(selectedProduct)}
      previous={previous}
      signedIn={signedIn}
      initialOrderOpen={true}
      orderId={orderId}
      startEditing={edit === "1"}
    />
  );
}

export default function PlaceOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; format?: string; edit?: string; order?: string }>;
}) {
  return (
    <Suspense fallback={<LandingSkeleton />}>
      <PlaceOrderContent searchParams={searchParams} />
    </Suspense>
  );
}
