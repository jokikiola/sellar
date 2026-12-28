"use client";

import { CrossIcon, TickCircleIcon } from "@/components/icons";
import { CtaButton, CtaLink } from "@/components/landing/cta-button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function SuccessDialog({
  open,
  title,
  message,
  onClose,
  action,
}: {
  open: boolean;
  title: string;
  message: string;
  onClose: () => void;
  action?: { href: string; label: string };
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="z-[80] bg-black/55 supports-backdrop-filter:backdrop-blur-md!"
        className="z-[80] gap-0 rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-0 text-[color:var(--shop-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.28)] ring-0 sm:max-w-[480px]"
      >
        <div className="px-6 pt-6 pb-6 sm:px-8 sm:pt-7 sm:pb-8">
          <div className="mb-6 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
            <DialogTitle className="m-0 font-display text-[22px] leading-[1.1] text-[color:var(--shop-ink)]">
              {title}
            </DialogTitle>
            <DialogClose
              aria-label="Close"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
            >
              <CrossIcon size={16} color="currentColor" />
            </DialogClose>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex size-[72px] items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <TickCircleIcon size={40} color="currentColor" />
            </div>
            <p className="mt-4 text-center font-medium text-[15.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
              {message}
            </p>
          </div>
          <div className="mt-7">
            {action ? (
              <CtaLink href={action.href} className="h-[52px] w-full">
                {action.label}
              </CtaLink>
            ) : (
              <CtaButton type="button" onClick={onClose} className="h-[52px] w-full">
                Got it
              </CtaButton>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
