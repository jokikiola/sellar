"use client";

import type { User } from "@supabase/supabase-js";
import { LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BoxIcon,
  BuyIcon,
  CrossIcon,
  LockIcon,
  LogoutIcon,
  MenuIcon,
  ProfileCircleIcon,
  UserIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type HeaderNavProps = {
  variant?: "unsigned" | "auth" | "signedIn" | "checkout" | "orders";
  tone?: "default" | "hero";
  className?: string;
};

const unsignedItems = [
  { href: "/books", label: "Books" },
  { href: "/#about-author", label: "Author" },
  { href: "/#about-book", label: "About" },
  { href: "/#faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;

const authItems = [
  { href: "/", label: "Home" },
  { href: "/books", label: "Books" },
  { href: "/#about-author", label: "Author" },
  { href: "/#about-book", label: "About" },
  { href: "/#faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;

const signedInItems = [
  { href: "/books", label: "Books" },
  { href: "/home#about-author", label: "Author" },
  { href: "/home#about-book", label: "About" },
  { href: "/home#faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;

function initials(user: User) {
  const name = String(user.user_metadata?.full_name ?? "").trim();
  if (name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }
  return (user.email?.[0] ?? "U").toUpperCase();
}

function AccountMenu({
  user,
  isAdmin,
  onSignOut,
}: {
  user: User | null;
  isAdmin: boolean;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuBox, setMenuBox] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function place() {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMenuBox({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }

    function onPointer(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (buttonRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-account-menu]")) return;
      setOpen(false);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    place();
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-[10px] border-0 bg-transparent px-[16px] py-[10px] text-left font-medium text-[15px] leading-[normal] text-[color:var(--shop-ink)]";

  const menu =
    open && menuBox
      ? createPortal(
          <div
            data-account-menu
            role="menu"
            style={{ top: menuBox.top, right: menuBox.right }}
            className="fixed z-[80] min-w-[176px] rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] py-[8px] shadow-[0_18px_50px_rgba(8,17,22,0.18)]"
          >
            {user ? (
              <>
                {isAdmin ? (
                  <Link href="/admin" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                    <LayoutDashboard size={18} color="currentColor" />
                    Dashboard
                  </Link>
                ) : null}
                <Link href="/profile" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                  <UserIcon size={18} color="currentColor" />
                  Profile
                </Link>
                <Link href="/orders" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                  <BoxIcon size={18} color="currentColor" />
                  Track order
                </Link>
                <Link
                  href="/change-password"
                  role="menuitem"
                  className={itemClass}
                  onClick={() => setOpen(false)}
                >
                  <LockIcon size={18} color="currentColor" />
                  Change password
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  className={cn(itemClass, "cursor-pointer text-[#c2410c]")}
                  onClick={() => {
                    setOpen(false);
                    onSignOut();
                  }}
                >
                  <LogoutIcon size={18} color="#c2410c" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  role="menuitem"
                  className="block px-[28px] py-[10px] text-center font-medium text-[16px] leading-[normal] text-[color:var(--shop-ink)]"
                  onClick={() => setOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/create-account"
                  role="menuitem"
                  className="block px-[28px] py-[10px] text-center font-medium text-[16px] leading-[normal] text-[color:var(--shop-ink)]"
                  onClick={() => setOpen(false)}
                >
                  Create account
                </Link>
              </>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className={cn(
          "relative flex size-[40px] cursor-pointer items-center justify-center overflow-clip rounded-full border-0 p-0",
          user ? "bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)]" : "bg-[color:var(--shop-surface-muted)] text-[color:var(--shop-muted)]",
        )}
        onClick={() => setOpen((value) => !value)}
      >
        {user ? (
          <span className="font-bold text-[14px] leading-[normal]">{initials(user)}</span>
        ) : (
          <ProfileCircleIcon size={24} color="currentColor" />
        )}
      </button>
      {menu}
    </div>
  );
}

export function HeaderNav({ variant = "unsigned", tone = "default", className }: HeaderNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const hero = tone === "hero";

  useEffect(() => {
    function syncHash() {
      setHash(window.location.hash);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  function itemIsActive(href: string) {
    const [path, id] = href.split("#");
    const target = path || "/";
    if (id) return pathname === target && hash === `#${id}`;
    if (href === "/") return pathname === "/" && hash === "";
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  const items =
    variant === "auth"
      ? authItems
      : variant === "signedIn" || variant === "checkout"
        ? signedInItems
        : unsignedItems;
  const showCart = variant === "checkout";

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    const client = supabase;

    let active = true;

    async function loadRole(userId: string | null) {
      if (!userId) {
        if (active) setIsAdmin(false);
        return;
      }
      const { data: profile } = await client.from("profiles").select("role").eq("id", userId).maybeSingle();
      if (active) setIsAdmin(profile?.role === "admin");
    }

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user);
      void loadRole(data.user?.id ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      void loadRole(nextUser?.id ?? null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 flex w-full items-center gap-2 border-b border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]/92 px-3 py-3 text-[color:var(--shop-ink)] backdrop-blur-xl sm:px-4 desk:hidden",
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex size-[40px] shrink-0 items-center justify-center border-0 bg-transparent p-0"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CrossIcon size={18} color="currentColor" /> : <MenuIcon size={24} color="currentColor" />}
        </button>
        <Link
          href="/"
          className="mx-2 flex min-w-0 flex-1 items-center justify-center gap-2 font-display text-[13px] tracking-[0.02em] sm:text-[15px] sm:tracking-[0.04em]"
        >
          <span className="inline-block size-2 shrink-0 rounded-full bg-[color:var(--shop-accent)]" />
          <span className="truncate">Sacred But Fully Known</span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {showCart ? (
            <Link href="/checkout" aria-label="Cart" className="relative flex size-[40px] shrink-0 items-center justify-center">
              <BuyIcon size={24} color="currentColor" />
            </Link>
          ) : null}
          <AccountMenu user={user} isAdmin={isAdmin} onSignOut={signOut} />
        </div>
      </header>
      {!hero ? <div className="h-[65px] shrink-0 desk:hidden" aria-hidden /> : null}
      {open ? (
        <div className="fixed inset-x-0 top-[65px] bottom-0 z-40 overflow-y-auto bg-[color:var(--shop-surface)] desk:hidden">
          <nav className="flex flex-col gap-1 px-4 py-4">
            {items.map((item) => {
              const active = itemIsActive(item.href);
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-[10px] px-3 py-3 text-[16px]",
                    active
                      ? "font-bold text-[color:var(--shop-accent)]"
                      : "font-medium text-[color:var(--shop-ink-soft)]",
                  )}
                  onClick={() => {
                    setOpen(false);
                    setHash(item.href.includes("#") ? `#${item.href.split("#")[1]}` : "");
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}

      <nav
        className={cn(
          "absolute top-5 left-1/2 z-20 hidden w-[min(1240px,calc(100%-3rem))] -translate-x-1/2 items-center justify-between rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]/88 px-5 py-2.5 text-[color:var(--shop-ink)] shadow-[0_12px_36px_rgba(22,19,16,0.06)] backdrop-blur-xl desk:flex",
          className,
        )}
      >
        <Link href="/" className="flex items-center gap-2.5 px-2 font-display text-[16px] font-medium tracking-[-0.01em]">
          <span className="inline-flex size-6 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] font-sans text-[10px] font-bold tracking-[0.14em] text-[color:var(--shop-accent)] uppercase">
            SF
          </span>
          <span>Sacred But Fully Known</span>
        </Link>
        <div className="flex items-center gap-1">
          {items.map((item) => {
            const active = itemIsActive(item.href);
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13px] tracking-[0.01em] leading-[normal] whitespace-nowrap transition-colors",
                  active
                    ? "bg-[color:var(--shop-accent-soft)] font-semibold text-[color:var(--shop-accent)]"
                    : "font-medium text-[color:var(--shop-ink-soft)] hover:bg-[color:var(--shop-surface-muted)] hover:text-[color:var(--shop-ink)]",
                )}
                onClick={() => setHash(item.href.includes("#") ? `#${item.href.split("#")[1]}` : "")}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {showCart ? (
            <Link href="/checkout" aria-label="Cart" className="relative flex size-[40px] shrink-0 items-center justify-center">
              <BuyIcon size={24} color="currentColor" />
            </Link>
          ) : null}
          <AccountMenu user={user} isAdmin={isAdmin} onSignOut={signOut} />
        </div>
      </nav>
    </>
  );
}
