import type { ReactNode } from "react";
import { InfoCircleIcon } from "@/components/icons";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";

type CheckoutShellProps = {
  children: ReactNode;
  showPayBanner?: boolean;
};

export function CheckoutShell({
  children,
  showPayBanner = false,
}: CheckoutShellProps) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <HeaderNav variant="checkout" />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-4 pt-6 pb-16 sm:pt-8 desk:pt-32">
        {showPayBanner ? (
          <div className="mb-5 flex w-full max-w-[540px] items-start gap-2.5 rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-accent-soft)] px-4 py-3 text-[color:var(--shop-ink)] sm:items-center">
            <InfoCircleIcon size={20} color="var(--shop-accent)" className="shrink-0" />
            <p className="font-medium text-[12.5px] leading-[1.45] text-[color:var(--shop-ink)]">
              Kindly make payment before we can enable your E-copy download.
            </p>
          </div>
        ) : null}
        {children}
      </main>
      <Footer />
    </div>
  );
}
