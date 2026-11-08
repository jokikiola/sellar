import { Suspense } from "react";
import Link from "next/link";
import { CheckoutModal } from "@/components/checkout/checkout-modal";
import { CheckoutShell } from "@/components/checkout/checkout-shell";
import { CtaLink } from "@/components/landing/cta-button";
import { CheckoutCardSkeleton } from "@/components/landing/section-skeletons";
import { getPendingOrder } from "@/lib/orders.server";
import { listBookProducts } from "@/lib/products.server";

async function CheckoutGate({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderId } = await searchParams;
  const order = await getPendingOrder(orderId).catch(() => null);

  if (!order) {
    return (
      <div className="relative z-[2] w-full max-w-[480px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 py-9 text-center shadow-[0_24px_70px_rgba(12,23,38,0.06)]">
        <p className="font-display text-[22px] text-[color:var(--shop-ink)]">
          There is no unpaid order yet.
        </p>
        <p className="mt-2 text-[14px] text-[color:var(--shop-muted)]">
          Select a book format from the catalog to begin a new order.
        </p>
        <div className="mt-6 flex justify-center">
          <CtaLink href="/place-order?format=hard-copy">
            Place an order
          </CtaLink>
        </div>
      </div>
    );
  }

  const products = await listBookProducts().catch(() => []);
  const product = products.find((item) => item.slug === order.productSlug);
  return <CheckoutModal order={order} coverUrl={product?.designCoverUrl || product?.frontCoverUrl} />;
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  return (
    <CheckoutShell>
      <Suspense fallback={<CheckoutCardSkeleton />}>
        <CheckoutGate searchParams={searchParams} />
      </Suspense>
    </CheckoutShell>
  );
}
