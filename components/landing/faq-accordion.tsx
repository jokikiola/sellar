"use client";

import { useState } from "react";
import { CrossIcon, PlusIcon } from "@/components/icons";
import type { BookFaq } from "@/lib/faqs";
import { cn } from "@/lib/utils";

export function FaqAccordion({ faqs }: { faqs: BookFaq[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faqs"
      className="relative w-full overflow-hidden border-b border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-4 py-16 sm:px-5 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16 desk:grid-cols-[400px_minmax(0,1fr)] desk:gap-20">
        <div className="min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
            <span>04 / Reader Desk</span>
            <span className="inline-block h-px w-8 bg-[color:var(--shop-accent)]" />
            <span>FAQs</span>
          </div>
          <h2 className="mt-3 font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[40px] desk:text-[48px]">
            Common Enquiries Before You Order
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-[color:var(--shop-muted)]">
            Everything you need to know regarding nationwide courier dispatch, instant digital
            downloads, formats, and Paystack checkout.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3.5">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const key = item.id ?? item.question;

            return (
              <div
                key={key}
                className={cn(
                  "rounded-[22px] border transition-colors",
                  isOpen
                    ? "border-[color:var(--shop-accent)] bg-[color:var(--shop-accent-soft)]/60"
                    : "border-[color:var(--shop-line)] bg-[color:var(--shop-bg)]",
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-4 text-left sm:gap-4 sm:px-6 sm:py-5"
                >
                  <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3.5">
                    <span className="shrink-0 font-display text-[13px] italic text-[color:var(--shop-muted)]">
                      0{index + 1}
                    </span>
                    <p className="min-w-0 font-display text-[16px] leading-[1.35] font-medium text-[color:var(--shop-ink)] sm:text-[20px]">
                      {item.question}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                      isOpen
                        ? "border-[color:var(--shop-accent)] bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)]"
                        : "border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink)]",
                    )}
                  >
                    {isOpen ? (
                      <CrossIcon size={13} color="currentColor" />
                    ) : (
                      <PlusIcon size={13} color="currentColor" />
                    )}
                  </span>
                </button>
                {isOpen ? (
                  <p className="px-4 pb-5 pl-10 text-[14.5px] leading-[1.75] text-[color:var(--shop-ink-soft)] sm:px-6 sm:pb-6 sm:pl-12 sm:text-[15.5px]">
                    {item.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
