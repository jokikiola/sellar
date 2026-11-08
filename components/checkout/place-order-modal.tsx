"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createOrder } from "@/app/actions/orders";
import { ArrowLeftIcon, CrossIcon, EditIcon } from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { IconInputField } from "@/components/ui/input-field";
import type { DeliveryAddress } from "@/lib/orders";
import { cn } from "@/lib/utils";

export function PlaceOrderModal({
  format = "hard-copy",
  previous = null,
  startEditing = false,
  orderId = null,
  stayOnPage = false,
  onDismiss,
}: {
  format?: string;
  previous?: DeliveryAddress | null;
  startEditing?: boolean;
  orderId?: string | null;
  stayOnPage?: boolean;
  onDismiss?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [useNewAddress, setUseNewAddress] = useState(startEditing || !previous);
  const saved = previous && !useNewAddress ? previous : null;
  const closeHref = orderId ? `/checkout?order=${orderId}` : "/home";

  async function submit(formData: FormData) {
    setPending(true);
    setError(null);
    const result = await createOrder(formData);
    setPending(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    if (stayOnPage) {
      setOpen(false);
      onDismiss?.();
      router.refresh();
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) {
          if (onDismiss) onDismiss();
          else router.push(closeHref);
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="z-[80] bg-black/55 supports-backdrop-filter:backdrop-blur-md!"
        className={cn(
          "z-[80] max-h-[min(760px,calc(100dvh-2rem))] gap-0 overflow-y-auto rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-0 text-[color:var(--shop-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.28)] ring-0",
          saved ? "sm:max-w-[480px]" : "sm:max-w-[560px]",
        )}
      >
        <form
          className={
            saved
              ? "px-6 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8"
              : "px-6 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8"
          }
          onSubmit={async (event) => {
            event.preventDefault();
            await submit(new FormData(event.currentTarget));
          }}
        >
          <input type="hidden" name="format" value={format} />
          {stayOnPage ? <input type="hidden" name="stay" value="profile" /> : null}
          {orderId ? <input type="hidden" name="order" value={orderId} /> : null}
          {saved ? (
            <>
              <input type="hidden" name="country" value={saved.country} />
              <input type="hidden" name="state" value={saved.state} />
              <input type="hidden" name="town" value={saved.town} />
              <input type="hidden" name="landmark" value={saved.landmark} />
              <input type="hidden" name="phone" value={saved.phone} />
            </>
          ) : null}
          {previous && !saved ? (
            <button
              type="button"
              className="mb-4 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-[13px] text-[color:var(--shop-accent)] hover:underline"
              onClick={() => {
                setError(null);
                setUseNewAddress(false);
              }}
            >
              <ArrowLeftIcon size={16} color="currentColor" />
              Back to my address
            </button>
          ) : null}
          <div className="mb-5 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-4">
            <DialogTitle className="m-0 font-display text-[22px] leading-[1.1] text-[color:var(--shop-ink)]">
              Delivery address
            </DialogTitle>
            <DialogClose
              aria-label="Close"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
            >
              <CrossIcon size={16} color="currentColor" />
            </DialogClose>
          </div>
          {saved ? (
            <div className="rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-4">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold text-[14px] text-[color:var(--shop-ink)]">Previous address</p>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-[13px] text-[color:var(--shop-accent)] hover:underline"
                  onClick={() => {
                    setError(null);
                    setUseNewAddress(true);
                  }}
                >
                  <EditIcon size={16} color="currentColor" />
                  Use new address
                </button>
              </div>
              <div className="flex flex-col gap-2.5">
                <AddressRow label="State" value={saved.state} />
                <AddressRow label="City/Town" value={saved.town} />
                <AddressRow label="Phone number" value={saved.phone} />
                <AddressRow label="Nearest landmark" value={saved.landmark} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
              <IconInputField label="Country" name="country" placeholder="Select" defaultValue={previous?.country ?? ""} />
              <IconInputField label="State" name="state" placeholder="Select" defaultValue={previous?.state ?? ""} />
              <IconInputField label="Town" name="town" placeholder="Select" defaultValue={previous?.town ?? ""} />
              <IconInputField
                label="Nearest landmark"
                name="landmark"
                placeholder="Enter house address"
                defaultValue={previous?.landmark ?? ""}
              />
              <div className="col-span-1 sm:col-span-2">
                <IconInputField
                  label="Phone number"
                  name="phone"
                  placeholder="Select"
                  defaultValue={previous?.phone ?? ""}
                />
              </div>
            </div>
          )}
          {error ? (
            <p className="mt-4 font-medium text-[13px] text-red-500">{error}</p>
          ) : null}
          <CtaButton type="submit" disabled={pending} className="mt-6 h-[52px] w-full">
            {saved ? "Proceed" : "Save"}
          </CtaButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddressRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="font-normal text-[13px] text-[color:var(--shop-muted)]">{label}</p>
      <p className="max-w-[220px] text-right font-medium text-[13.5px] text-[color:var(--shop-ink)]">{value}</p>
    </div>
  );
}
