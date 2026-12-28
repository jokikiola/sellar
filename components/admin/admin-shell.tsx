"use client";

import {
  ArrowUpRight,
  BookOpen,
  CircleHelp,
  FileText,
  LayoutDashboard,
  Mail,
  Package,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/products", label: "Books", icon: BookOpen },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/enquiries", label: "Messages", icon: Mail },
  { href: "/admin/faqs", label: "FAQs", icon: CircleHelp },
  { href: "/admin/legal", label: "Legal pages", icon: FileText },
] as const;

function initials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "A";
}

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative h-dvh overflow-hidden bg-[color:var(--shop-bg-deep)] text-[color:var(--shop-ink)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "var(--shop-glow)" }}
      />
      <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1440px] flex-col gap-4 px-4 py-4 desk:flex-row desk:items-stretch desk:gap-6 desk:px-6 desk:py-6">
        <aside className="shrink-0 desk:h-full desk:w-[260px]">
          <div className="flex flex-col rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]/95 p-3.5 shadow-[0_14px_44px_rgba(12,23,38,0.06)] backdrop-blur-md desk:h-full">
            <div className="flex items-center justify-between gap-2 px-2 py-2">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[color:var(--shop-accent)] font-bold text-[14px] text-[color:var(--shop-accent-contrast)]">
                  {initials(name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase">
                    Bookstore Admin
                  </p>
                  <p className="truncate font-display text-[16px] font-medium text-[color:var(--shop-ink)]">
                    {name}
                  </p>
                </div>
              </div>
              <ThemeToggle />
            </div>

            <nav className="mt-3 flex gap-1 overflow-x-auto desk:min-h-0 desk:flex-1 desk:flex-col desk:overflow-y-auto">
              {links.map((link) => {
                const active =
                  link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex shrink-0 items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[14px] font-medium text-[color:var(--shop-ink-soft)] transition-colors hover:bg-[color:var(--shop-surface-muted)] hover:text-[color:var(--shop-ink)]",
                      active &&
                        "bg-[color:var(--shop-accent-soft)] font-semibold text-[color:var(--shop-accent)] hover:bg-[color:var(--shop-accent-soft)] hover:text-[color:var(--shop-accent)]",
                    )}
                  >
                    <Icon size={16} strokeWidth={active ? 2.4 : 2} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/home"
              className="mt-3 flex items-center justify-between rounded-[14px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3.5 py-2.5 text-[14px] font-semibold text-[color:var(--shop-accent)] transition-colors hover:border-[color:var(--shop-accent)]"
            >
              View store
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </aside>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
