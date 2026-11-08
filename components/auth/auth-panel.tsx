import { Bookmark, BookOpen, Truck } from "lucide-react";
import { BookCover } from "@/components/landing/book-cover";

export function AuthPanel() {
  return (
    <div className="relative hidden w-[500px] shrink-0 flex-col justify-between overflow-hidden rounded-[32px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] p-9 desk:flex">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
          backgroundSize: "5rem 5rem",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
        }}
        aria-hidden
      />

      <div className="relative z-[1]">
        <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
          <Bookmark size={12} />
          <span>Reader Membership</span>
        </div>
        <h2 className="mt-4 font-display text-[32px] leading-[1.06] tracking-[-0.03em] text-[color:var(--shop-ink)]">
          Your personal library &amp; order desk.
        </h2>
        <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
          Sign in to download your digital PDF editions, track nationwide hardcover deliveries, and leave reader reviews.
        </p>
      </div>

      {/* Arch Book Plinth */}
      <div className="relative z-[1] my-7 flex min-h-[290px] items-center justify-center overflow-hidden rounded-t-[160px] rounded-b-[20px] border border-[color:var(--shop-line)] bg-[linear-gradient(180deg,var(--shop-surface)_0%,var(--shop-surface-muted)_100%)] p-6">
        <div className="animate-float relative w-[160px] -rotate-2 overflow-hidden rounded-[4px] ring-1 ring-black/10 shadow-[-16px_24px_44px_rgba(12,23,38,0.28)]">
          <BookCover width={160} height={230} className="h-auto w-full" />
        </div>
      </div>

      <div className="relative z-[1] grid grid-cols-2 gap-3 border-t border-[color:var(--shop-line)] pt-5 text-[12.5px]">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
            <BookOpen size={13} />
          </span>
          <div>
            <p className="font-display font-medium text-[color:var(--shop-ink)]">Instant E-Books</p>
            <p className="text-[color:var(--shop-muted)]">Download anytime</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
            <Truck size={13} />
          </span>
          <div>
            <p className="font-display font-medium text-[color:var(--shop-ink)]">Live Tracking</p>
            <p className="text-[color:var(--shop-muted)]">Doorstep dispatch</p>
          </div>
        </div>
      </div>
    </div>
  );
}
