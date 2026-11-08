"use client";

import Link from "next/link";
import { useState } from "react";
import { startPaystackCheckout, type PaystackChannel } from "@/app/actions/paystack";
import {
  BuildingIcon,
  CardIcon,
  CrossIcon,
  MobileIcon,
  ScanBarcodeIcon,
  TickCircleIcon,
} from "@/components/icons";
import { CtaButton, CtaLink } from "@/components/landing/cta-button";

const methods = [
  { channel: "card", icon: CardIcon, label: "Card" },
  { channel: "ussd", icon: MobileIcon, label: "USSD" },
  { channel: "bank_transfer", icon: BuildingIcon, label: "Bank transfer" },
  { channel: "qr", icon: ScanBarcodeIcon, label: "QR Coder" },
] as const satisfies ReadonlyArray<{
  channel: PaystackChannel;
  icon: typeof CardIcon;
  label: string;
}>;

export function PaymentMethodModal({
  orderId,
  notice,
}: {
  orderId?: string;
  notice?: string;
}) {
  const [error, setError] = useState<string | null>(notice ?? null);
  const [pending, setPending] = useState(false);

  async function pay(channel: PaystackChannel) {
    if (!orderId) {
      setError("Save a delivery address before paying.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await startPaystackCheckout(orderId, channel);
    if (result?.url) {
      window.location.assign(result.url);
      return;
    }
    setPending(false);
    setError(result?.error ?? "Paystack could not start this payment.");
  }

  return (
    <div className="relative z-[2] w-full max-w-[540px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 pt-6 pb-7 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:px-8 sm:pt-7 sm:pb-8">
      <div className="mb-5 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
            Paystack Checkout
          </span>
          <h1 className="m-0 pr-3 font-display text-[22px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[24px]">
            How would you like to pay
          </h1>
        </div>
        <Link
          href="/checkout"
          aria-label="Close"
          className="flex size-8 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
        >
          <CrossIcon size={16} color="currentColor" />
        </Link>
      </div>
      <p className="mb-4 font-semibold text-[14px] text-[color:var(--shop-ink)]">
        Select payment method
      </p>
      {error ? (
        <p className="mb-3 font-medium text-[13px] text-red-500">{error}</p>
      ) : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {methods.map((method) => (
          <button
            key={method.label}
            type="button"
            disabled={pending}
            onClick={() => pay(method.channel)}
            className="flex h-[54px] min-w-0 cursor-pointer items-center gap-3 rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 text-left font-semibold text-[14px] text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)] hover:bg-[color:var(--shop-surface-muted)] disabled:cursor-wait"
          >
            <method.icon size={20} color="var(--shop-accent)" />
            {method.label}
          </button>
        ))}
      </div>
      <Link
        href="/checkout"
        className="mt-6 block text-center font-semibold text-[14px] text-[color:var(--shop-accent)] hover:underline"
      >
        Cancel
      </Link>
    </div>
  );
}

export function CardPaymentModal({
  orderId,
  totalLabel = "NGN 3,500.00",
}: {
  orderId?: string;
  totalLabel?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function pay() {
    if (!orderId) {
      setError("Save a delivery address before paying.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await startPaystackCheckout(orderId, "card");
    if (result?.url) {
      window.location.assign(result.url);
      return;
    }
    setPending(false);
    setError(result?.error ?? "Paystack could not start this payment.");
  }

  return (
    <div className="relative z-[2] w-full max-w-[540px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 pt-6 pb-7 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:px-8 sm:pt-7 sm:pb-8">
      <div className="mb-4 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
        <h1 className="m-0 font-display text-[22px] leading-[1.1] text-[color:var(--shop-ink)]">
          Card payment
        </h1>
        <Link
          href="/payment"
          aria-label="Close"
          className="flex size-8 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
        >
          <CrossIcon size={16} color="currentColor" />
        </Link>
      </div>
      <p className="mb-5 font-normal text-[14px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
        Card details are entered securely on Paystack. We never store your card number.
      </p>
      {error ? (
        <p className="mb-3 font-medium text-[13px] text-red-500">{error}</p>
      ) : null}
      <CtaButton type="button" disabled={pending} onClick={pay} className="mt-4 h-[52px] w-full">
        Pay {totalLabel}
      </CtaButton>
    </div>
  );
}

export function PaymentSuccessModal() {
  return (
    <div className="relative z-[2] w-full max-w-[540px]">
      <PaymentMethodModal />
      <div className="absolute top-3 right-2 left-2 z-[3] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 pt-6 pb-7 shadow-[0_24px_70px_rgba(12,23,38,0.2)] sm:top-4 sm:right-4 sm:left-4 sm:px-8 sm:pt-7 sm:pb-8">
        <div className="mb-6 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
          <h1 className="m-0 font-display text-[22px] leading-[1.1] text-[color:var(--shop-ink)]">
            Order Confirmed
          </h1>
          <Link
            href="/home"
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
          >
            <CrossIcon size={16} color="currentColor" />
          </Link>
        </div>
        <div className="flex flex-col items-center">
          <div className="flex size-[72px] items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <TickCircleIcon size={40} color="currentColor" />
          </div>
          <p className="mt-4 font-display text-[20px] font-medium text-[color:var(--shop-ink)]">
            Order has been placed successfully
          </p>
        </div>
        <div className="mt-7 flex items-center justify-between gap-4">
          <Link
            href="/home"
            className="flex h-[48px] flex-1 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] font-semibold text-[14px] text-[color:var(--shop-ink)]"
          >
            Got it
          </Link>
          <CtaLink href="/orders" className="h-[48px] flex-1">
            Track your order
          </CtaLink>
        </div>
      </div>
    </div>
  );
}
