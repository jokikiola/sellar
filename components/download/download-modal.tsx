"use client";

import Link from "next/link";
import { useState } from "react";
import { startEcopyPayment, type PaystackChannel } from "@/app/actions/paystack";
import {
  BuildingIcon,
  CardIcon,
  CrossIcon,
  DocumentDownloadIcon,
  InfoCircleIcon,
  MobileIcon,
  ScanBarcodeIcon,
  UnlockIcon,
} from "@/components/icons";
import { BookCover } from "@/components/landing/book-cover";
import { CtaLink } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { BookColorSync } from "@/components/theme/book-color-sync";

const methods = [
  { icon: CardIcon, label: "Card", channel: "card" },
  { icon: BuildingIcon, label: "Bank transfer", channel: "bank_transfer" },
  { icon: MobileIcon, label: "USSD", channel: "ussd" },
  { icon: ScanBarcodeIcon, label: "QR code", channel: "qr" },
] as const satisfies ReadonlyArray<{
  icon: typeof CardIcon;
  label: string;
  channel: PaystackChannel;
}>;

type DownloadModalProps = {
  mode?: "guest" | "pay" | "ready";
  paid?: boolean;
  format?: string;
  priceLabel?: string;
  coverUrl?: string | null;
};

export function DownloadModal({
  mode,
  paid = false,
  format = "e-copy",
  priceLabel = "NGN 3,500.00",
  coverUrl = null,
}: DownloadModalProps) {
  const resolvedMode = mode ?? (paid ? "ready" : "guest");
  const isReady = resolvedMode === "ready";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function pay(channel: PaystackChannel) {
    setPending(true);
    setError(null);
    const result = await startEcopyPayment(channel, format);
    if ("url" in result && result.url) {
      window.location.assign(result.url);
      return;
    }
    setPending(false);
    setError(("error" in result && result.error) || "Paystack could not start this payment.");
  }

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <BookColorSync coverUrl={coverUrl} />
      <HeaderNav variant={resolvedMode === "guest" ? "unsigned" : "signedIn"} />

      <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 pt-6 pb-16 sm:px-5 sm:pt-8 desk:pt-32">
        <div className="w-full max-w-[680px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:p-10">
          <div className="flex w-full items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
                Digital Edition
              </span>
              <h1 className="m-0 font-display text-[24px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[28px]">
                Download E-copy
              </h1>
            </div>
            <Link
              href={isReady ? "/home" : "/"}
              aria-label="Close"
              className="flex size-9 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
            >
              <CrossIcon size={18} color="currentColor" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col">
            {isReady ? null : (
              <div className="mb-5 flex w-full items-start gap-2.5 rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-accent-soft)] px-4 py-3 sm:items-center">
                <InfoCircleIcon size={20} color="var(--shop-accent)" className="shrink-0" />
                <p className="font-medium text-[13.5px] leading-[1.45] text-[color:var(--shop-ink)]">
                  Kindly make payment before we can enable your E-copy download.
                </p>
              </div>
            )}

            <div className="flex w-full flex-col items-start gap-5 rounded-[22px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-5 sm:flex-row sm:items-center sm:gap-6">
              <div className="relative mx-auto h-[210px] w-[150px] shrink-0 overflow-clip rounded-[8px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] sm:mx-0">
                <BookCover
                  src={coverUrl}
                  width={150}
                  height={210}
                  className="absolute inset-0"
                />
              </div>

              <div className="flex w-full flex-col items-start">
                <span className="rounded-full bg-[color:var(--shop-accent-soft)] px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.12em] text-[color:var(--shop-accent)] uppercase">
                  Instant PDF Edition
                </span>
                <p className="mt-2 font-display text-[22px] font-medium text-[color:var(--shop-ink)]">
                  E-copy
                </p>
                <p className="mt-1.5 font-normal text-[14.5px] leading-[1.6] text-[color:var(--shop-muted)]">
                  Read instantly on your device. Available in high-resolution PDF format.
                </p>

                {isReady ? null : (
                  <p className="mt-3 font-display text-[22px] font-semibold text-[color:var(--shop-accent)]">
                    {priceLabel}
                  </p>
                )}

                {isReady ? (
                  <CtaLink
                    href={`/api/download?format=${format}`}
                    className="mt-4 h-[52px] w-full sm:w-auto"
                  >
                    <span>Download book 5mb</span>
                    <DocumentDownloadIcon size={20} color="currentColor" />
                  </CtaLink>
                ) : resolvedMode === "guest" ? (
                  <CtaLink
                    href={`/create-account?next=${encodeURIComponent(`/download?format=${format}`)}`}
                    className="mt-4 h-[52px] w-full sm:w-auto"
                  >
                    <UnlockIcon size={20} color="currentColor" />
                    <span>Create an account</span>
                    <DocumentDownloadIcon size={20} color="currentColor" />
                  </CtaLink>
                ) : null}
              </div>
            </div>

            {isReady ? null : (
              <div className="mt-7 w-full">
                <p className="font-display text-[18px] font-medium text-[color:var(--shop-ink)]">
                  Select payment method
                </p>
                {error ? (
                  <p className="mt-2 font-medium text-[13.5px] text-red-500">
                    {error}
                  </p>
                ) : null}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {methods.map((method) =>
                    resolvedMode === "pay" ? (
                      <button
                        key={method.label}
                        type="button"
                        disabled={pending}
                        onClick={() => pay(method.channel)}
                        className="flex h-[54px] cursor-pointer items-center gap-3 rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 text-left font-semibold text-[15px] text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)] hover:bg-[color:var(--shop-surface-muted)] disabled:cursor-wait"
                      >
                        <method.icon size={22} color="var(--shop-accent)" />
                        {method.label}
                      </button>
                    ) : (
                      <Link
                        key={method.label}
                        href={`/create-account?next=${encodeURIComponent(`/download?format=${format}`)}`}
                        className="flex h-[54px] items-center gap-3 rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 font-semibold text-[15px] text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)] hover:bg-[color:var(--shop-surface-muted)]"
                      >
                        <method.icon size={22} color="var(--shop-accent)" />
                        {method.label}
                      </Link>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
