"use client";

import Link from "next/link";
import { useState } from "react";
import { updateOrderQuantity } from "@/app/actions/orders";
import { AddIcon, CrossIcon, EditIcon, MinusIcon } from "@/components/icons";
import { BookCover } from "@/components/landing/book-cover";
import { CtaLink } from "@/components/landing/cta-button";
import { formatNgn } from "@/lib/money";
import type { CustomerOrder } from "@/lib/orders";

function SummaryRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="font-normal text-[13px] text-[color:var(--shop-muted)]">{label}</p>
      <p
        className={
          bold
            ? "text-right font-semibold text-[13.5px] text-[color:var(--shop-ink)]"
            : "max-w-[220px] text-right font-medium text-[13.5px] text-[color:var(--shop-ink)]"
        }
      >
        {value}
      </p>
    </div>
  );
}

export function CheckoutModal({ order, coverUrl = null }: { order: CustomerOrder; coverUrl?: string | null }) {
  const [current, setCurrent] = useState(order);
  const [error, setError] = useState<string | null>(null);
  const quantity = current.quantity;
  const subtotal = current.unitPriceKobo * quantity;
  const delivery = current.kind === "hard_copy" ? current.deliveryFeeKobo : 0;

  async function changeQuantity(next: number) {
    const result = await updateOrderQuantity(current.id, next);
    if (result?.order) {
      setCurrent(result.order);
      setError(null);
      return;
    }
    setError(result?.error ?? "Quantity could not be updated.");
  }

  return (
    <div className="relative z-[2] w-full max-w-[500px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 pt-6 pb-7 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:px-8 sm:pt-7 sm:pb-8">
      <div className="mb-5 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
            Order Review
          </span>
          <h1 className="m-0 font-display text-[24px] leading-[1.1] text-[color:var(--shop-ink)]">
            Checkout
          </h1>
        </div>
        <Link
          href="/home"
          aria-label="Close"
          className="flex size-8 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
        >
          <CrossIcon size={16} color="currentColor" />
        </Link>
      </div>

      <div className="rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-4">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-[14px] text-[color:var(--shop-ink)]">
            Delivery detail
          </p>
          <Link
            href={`/place-order?format=${encodeURIComponent(current.productSlug || "hard-copy")}&edit=1&order=${current.id}`}
            className="inline-flex items-center gap-1.5 font-semibold text-[13px] text-[color:var(--shop-accent)] hover:underline"
          >
            <EditIcon size={16} color="currentColor" />
            Change delivery address
          </Link>
        </div>
        <div className="flex flex-col gap-2.5">
          <SummaryRow label="State" value={current.state || "—"} />
          <SummaryRow label="City/Town" value={current.town || "—"} />
          <SummaryRow label="Phone number" value={current.phone || "—"} />
          <SummaryRow label="Nearest landmark" value={current.landmark || "—"} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-3.5">
        <div className="flex items-center gap-3">
          <div className="relative h-[54px] w-[40px] overflow-clip rounded-[4px] bg-[color:var(--shop-bg-deep)]">
            <BookCover src={coverUrl} width={40} height={54} className="absolute inset-0" />
          </div>
          <div>
            <p className="font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
              {current.productName}
            </p>
            <p className="font-semibold text-[13px] text-[color:var(--shop-accent)]">
              {formatNgn(current.unitPriceKobo)}
            </p>
          </div>
        </div>
        <div className="flex h-[34px] items-center gap-3 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="flex size-4 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[color:var(--shop-ink)]"
            onClick={() => changeQuantity(Math.max(1, quantity - 1))}
          >
            <MinusIcon size={14} color="currentColor" />
          </button>
          <span className="min-w-[14px] text-center font-semibold text-[14px] text-[color:var(--shop-ink)]">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="flex size-4 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[color:var(--shop-ink)]"
            onClick={() => changeQuantity(Math.min(99, quantity + 1))}
          >
            <AddIcon size={14} color="currentColor" />
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-4">
        <p className="mb-3 font-semibold text-[14px] text-[color:var(--shop-ink)]">
          Order summary
        </p>
        <div className="flex flex-col gap-2.5">
          <SummaryRow label="No. of item" value={String(quantity)} bold />
          <SummaryRow label="Subtotal" value={formatNgn(subtotal)} />
          <SummaryRow label="Delivery fee" value={formatNgn(delivery)} />
          <SummaryRow label="Total amount" value={formatNgn(current.amountKobo)} bold />
        </div>
      </div>
      {error ? (
        <p className="mt-3 font-medium text-[13px] text-red-500">{error}</p>
      ) : null}

      <CtaLink href={`/payment?order=${current.id}`} className="mt-5 h-[52px] w-full">
        Checkout {formatNgn(current.amountKobo)}
      </CtaLink>
    </div>
  );
}
