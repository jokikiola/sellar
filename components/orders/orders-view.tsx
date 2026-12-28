"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeftIcon, TickCircleIcon } from "@/components/icons";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { formatDay, formatNgn, formatPlaced } from "@/lib/money";
import type { CustomerOrder, OrderStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

type OrderTab = "ongoing" | "delivered" | "cancelled";

const statusClass: Record<OrderStatus, string> = {
  pending: "bg-[color:var(--shop-accent-soft)] text-[color:var(--shop-accent)]",
  awaiting: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  transit: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  confirmed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  delivered: "bg-[color:var(--shop-ink)] text-[color:var(--shop-bg)]",
  cancelled: "bg-[color:var(--shop-surface-muted)] text-[color:var(--shop-muted)]",
};

const statusLabel: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  awaiting: "Awaiting confirmation",
  transit: "Order on transit",
  confirmed: "Order confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusRank: Record<OrderStatus, number> = {
  pending: 0,
  awaiting: 1,
  confirmed: 2,
  transit: 3,
  delivered: 4,
  cancelled: -1,
};

const trackingSteps = [
  { title: "Order placed", detail: "We received your order" },
  { title: "Order confirmed", detail: "The store confirmed your order" },
  { title: "Order on transit", detail: "Your order is on the way" },
  { title: "Delivered", detail: "Your order has been delivered" },
];

export function OrdersView({ orders }: { orders: CustomerOrder[] }) {
  const [tab, setTab] = useState<OrderTab>("ongoing");
  const [selected, setSelected] = useState<string | null>(null);

  const trackable = useMemo(
    () => orders.filter((order) => order.kind !== "e_copy"),
    [orders],
  );

  const visible = useMemo(() => {
    return trackable.filter((order) => {
      if (tab === "delivered") return order.status === "delivered";
      if (tab === "cancelled") return order.status === "cancelled";
      return order.status !== "delivered" && order.status !== "cancelled";
    });
  }, [trackable, tab]);

  const counts = {
    ongoing: trackable.filter((order) => order.status !== "delivered" && order.status !== "cancelled").length,
    delivered: trackable.filter((order) => order.status === "delivered").length,
    cancelled: trackable.filter((order) => order.status === "cancelled").length,
  };

  const selectedOrder = visible.find((order) => order.id === selected) ?? null;

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <HeaderNav variant="orders" />

      <section className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-6 pb-14 sm:px-5 sm:pt-8 sm:pb-16 desk:pt-32">
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            aria-label="Back"
            className="flex size-9 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)]"
          >
            <ArrowLeftIcon size={18} color="currentColor" />
          </Link>
          <div>
            <span className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
              Courier &amp; Fulfilment
            </span>
            <h1 className="m-0 font-display text-[28px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[34px]">
              {tab === "delivered" ? "Your Orders" : "Order Tracking"}
            </h1>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-[color:var(--shop-line)]">
          {(
            [
              ["ongoing", "Ongoing order", counts.ongoing],
              ["delivered", "Delivered order", counts.delivered],
              ["cancelled", "Cancelled order", counts.cancelled],
            ] as const
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              className={cn(
                "relative flex shrink-0 cursor-pointer items-center gap-2 border-0 bg-transparent pb-3.5 font-semibold text-[14px] transition-colors",
                tab === key
                  ? "text-[color:var(--shop-accent)]"
                  : "text-[color:var(--shop-muted)] hover:text-[color:var(--shop-ink)]",
              )}
              onClick={() => {
                setTab(key);
                setSelected(null);
              }}
            >
              {label}
              {count > 0 && tab === key ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-[color:var(--shop-accent)] font-semibold text-[11px] text-[color:var(--shop-accent-contrast)]">
                  {count}
                </span>
              ) : null}
              {tab === key ? (
                <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[color:var(--shop-accent)]" />
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-stretch gap-6 lg:flex-row lg:items-start">
          <div className="flex w-full flex-col gap-3 lg:w-[420px] lg:shrink-0">
            {visible.length === 0 ? (
              <div className="rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-5 py-8 text-center text-[14px] text-[color:var(--shop-muted)]">
                No orders in this tab yet.
              </div>
            ) : null}
            {visible.map((order) => (
              <button
                key={order.id}
                type="button"
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-[20px] border bg-[color:var(--shop-surface)] px-5 py-4 text-left transition-all",
                  selected === order.id
                    ? "border-[color:var(--shop-accent)] shadow-[0_14px_36px_rgba(12,23,38,0.08)]"
                    : "border-[color:var(--shop-line)] hover:border-[color:var(--shop-accent)]/40",
                )}
                onClick={() => setSelected(order.id)}
              >
                <div>
                  <p className="font-display text-[17px] font-medium text-[color:var(--shop-ink)]">
                    {order.productName}
                  </p>
                  <p className="mt-1 font-normal text-[12.5px] text-[color:var(--shop-muted)]">
                    {formatPlaced(order.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold text-[11px] whitespace-nowrap",
                    statusClass[order.status],
                  )}
                >
                  {statusLabel[order.status]}
                </span>
              </button>
            ))}
          </div>

          <div className="min-h-[320px] flex-1 rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_24px_70px_rgba(12,23,38,0.05)] sm:min-h-[500px] sm:p-8">
            {selectedOrder ? (
              <OrderDetail order={selectedOrder} />
            ) : (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <p className="max-w-[240px] text-center font-normal text-[14px] leading-[1.6] text-[color:var(--shop-muted)]">
                  No order has been selected. Click an order on the left to inspect its tracking and payment details.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function stepDates(order: CustomerOrder) {
  const placed = order.paidAt ?? (order.status === "pending" ? null : order.createdAt);
  return [placed, order.confirmedAt, order.transitAt, order.deliveredAt];
}

function stepReached(order: CustomerOrder, index: number) {
  if (order.status === "cancelled") return Boolean(stepDates(order)[index]);
  return statusRank[order.status] > index;
}

function trackingDate(order: CustomerOrder, index: number) {
  const value = stepDates(order)[index];
  if (!stepReached(order, index) || !value) return "";
  return formatDay(value);
}

function deliveryEstimate(order: CustomerOrder) {
  if (!order.estimatedDelivery) return "To be confirmed";
  return formatDay(`${order.estimatedDelivery}T12:00:00.000Z`);
}

function OrderDetail({ order }: { order: CustomerOrder }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--shop-line)] pb-4">
        <p className="font-display text-[22px] font-medium text-[color:var(--shop-ink)]">
          {order.productName}
        </p>
        <span className={cn("rounded-full px-3 py-1 font-semibold text-[11.5px]", statusClass[order.status])}>
          {statusLabel[order.status]}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-4 sm:grid-cols-2">
        <div>
          <p className="font-normal text-[12px] text-[color:var(--shop-muted)]">
            Estimated delivery date
          </p>
          <p className="mt-1 font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
            {deliveryEstimate(order)}
          </p>
        </div>
        <div>
          <p className="font-normal text-[12px] text-[color:var(--shop-muted)]">
            Quantity placed
          </p>
          <p className="mt-1 font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
            {order.quantity}
          </p>
        </div>
      </div>

      <p className="mt-6 font-display text-[17px] font-medium text-[color:var(--shop-ink)]">
        Tracking status
      </p>
      <div className="mt-3 flex flex-col">
        {trackingSteps.map((step, index) => (
          <div key={step.title} className="flex gap-3">
            <div className="flex flex-col items-center">
              <TickCircleIcon
                size={20}
                color={stepReached(order, index) ? "#16a34a" : "var(--shop-muted)"}
              />
              {index < trackingSteps.length - 1 ? (
                <span className="my-1 h-[34px] w-px bg-[color:var(--shop-line)]" />
              ) : null}
            </div>
            <div className="flex flex-1 items-start justify-between pb-3">
              <div>
                <p className="font-semibold text-[13.5px] text-[color:var(--shop-ink)]">
                  {step.title}
                </p>
                <p className="font-normal text-[12.5px] text-[color:var(--shop-muted)]">
                  {step.detail}
                </p>
              </div>
              <p className="font-normal text-[12px] text-[color:var(--shop-muted)]">
                {trackingDate(order, index)}
              </p>
            </div>
          </div>
        ))}
        {order.status === "cancelled" ? (
          <div className="flex gap-3">
            <TickCircleIcon size={20} color="var(--shop-muted)" />
            <div className="flex flex-1 items-start justify-between">
              <div>
                <p className="font-semibold text-[13.5px] text-[color:var(--shop-ink)]">Cancelled</p>
                <p className="font-normal text-[12.5px] text-[color:var(--shop-muted)]">
                  This order will not be delivered
                </p>
              </div>
              <p className="font-normal text-[12px] text-[color:var(--shop-muted)]">
                {order.cancelledAt ? formatDay(order.cancelledAt) : ""}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[color:var(--shop-line)] pt-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
            Payment information
          </p>
          <Summary label="Payment method" value={order.paystackChannel ?? "Paystack"} />
          <p className="mt-3 font-semibold text-[12.5px] text-[color:var(--shop-ink)]">
            Payment detail
          </p>
          <Summary label="Item/s cost" value={formatNgn(order.unitPriceKobo * order.quantity)} />
          <Summary label="Delivery fee" value={formatNgn(order.deliveryFeeKobo)} />
          <Summary label="Total" value={formatNgn(order.amountKobo)} />
        </div>
        <div>
          <p className="mb-2 font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
            Delivery information
          </p>
          <Summary label="State" value={order.state || "—"} />
          <Summary label="City" value={order.town || "—"} />
          <Summary label="Nearest landmark" value={order.landmark || "—"} />
        </div>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-1.5 flex items-start justify-between gap-3">
      <p className="font-normal text-[12.5px] text-[color:var(--shop-muted)]">{label}</p>
      <p className="max-w-[200px] text-right font-medium text-[12.5px] text-[color:var(--shop-ink)]">
        {value}
      </p>
    </div>
  );
}
