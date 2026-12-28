"use client";

import Link from "next/link";
import { useState } from "react";
import { requestPasswordReset, signIn } from "@/app/actions/auth";
import { AuthPanel } from "@/components/auth/auth-panel";
import { GoogleLogo } from "@/components/auth/google-logo";
import { AtIcon, SmsIcon } from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { InputField } from "@/components/ui/input-field";
import { safeNextPath } from "@/lib/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <HeaderNav variant="auth" />
      <section className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-5 sm:pt-8 sm:pb-16 desk:pt-32 desk:pb-24">
        <div className="grid w-full max-w-[1060px] grid-cols-1 items-stretch gap-8 desk:grid-cols-[500px_minmax(0,1fr)] desk:gap-12">
          <AuthPanel />
          <form
            name="sign-in"
            className="mx-auto flex w-full min-w-0 max-w-[480px] flex-col justify-center rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_24px_70px_rgba(12,23,38,0.06)] sm:rounded-[32px] sm:p-10 desk:max-w-none"
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              setError(null);
              setNotice(null);
              const formData = new FormData(event.currentTarget);
              formData.set("next", safeNextPath(new URLSearchParams(window.location.search).get("next")));
              const result = await signIn(formData);
              setPending(false);
              if (result?.error) setError(result.error);
            }}
          >
            <span className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
              Reader Account
            </span>
            <h1 className="mt-2 font-display text-[28px] leading-[1.08] text-[color:var(--shop-ink)] sm:text-[40px]">
              Welcome Back
            </h1>
            <p className="mt-2 font-normal text-[15px] leading-[1.6] text-[color:var(--shop-muted)]">
              Kindly enter the correct details to sign into your account.
            </p>
            <div className="mt-7 flex flex-col gap-5">
              <InputField
                label="Email Address"
                name="email"
                type="email"
                placeholder="Enter your email address"
                icon={<SmsIcon size={20} color="currentColor" />}
              />
              <InputField
                label="Password"
                name="password"
                type="password"
                placeholder="Enter your password"
                icon={<AtIcon size={20} color="currentColor" />}
              />
              <div className="flex min-h-[28px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 font-medium text-[14px] text-[color:var(--shop-ink-soft)]">
                  <input
                    type="checkbox"
                    className="size-4 rounded border border-[color:var(--shop-line)] accent-[color:var(--shop-accent)]"
                  />
                  Remember me for 30 days
                </label>
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 text-left font-semibold text-[14px] text-[color:var(--shop-accent)] hover:underline"
                  onClick={async () => {
                    const input = document.getElementById("email-address");
                    const email = input instanceof HTMLInputElement ? input.value : "";
                    const result = await requestPasswordReset(email);
                    setError(result.error ?? null);
                    setNotice(result.message ?? null);
                  }}
                >
                  Forgot Password?
                </button>
              </div>
              {error ? (
                <p className="font-medium text-[14px] leading-[18px] text-red-500">{error}</p>
              ) : null}
              {notice ? (
                <p className="font-medium text-[14px] leading-[18px] text-[color:var(--shop-accent)]">{notice}</p>
              ) : null}
              <CtaButton type="submit" disabled={pending} className="h-[54px] w-full">
                Sign in
              </CtaButton>
              <div className="relative flex h-[24px] items-center justify-center">
                <span className="absolute inset-x-0 top-1/2 h-px bg-[color:var(--shop-line)]" />
                <span className="relative bg-[color:var(--shop-surface)] px-3 text-[13px] text-[color:var(--shop-muted)]">
                  Or
                </span>
              </div>
              <button
                type="button"
                className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] font-semibold text-[15px] text-[color:var(--shop-ink)] transition-colors hover:bg-[color:var(--shop-surface-muted)]"
                onClick={async () => {
                  const supabase = createClient();
                  if (!supabase) {
                    setError("Supabase is not configured yet.");
                    return;
                  }
                  const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
                  const { error: authError } = await supabase.auth.signInWithOAuth({
                    provider: "google",
                    options: {
                      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
                    },
                  });
                  if (authError) setError(authError.message);
                }}
              >
                <GoogleLogo />
                Sign in using Google
              </button>
              <p className="text-center font-medium text-[14.5px] text-[color:var(--shop-ink-soft)]">
                New here?{" "}
                <Link href="/create-account" className="font-bold text-[color:var(--shop-accent)] hover:underline">
                  Create an account
                </Link>
              </p>
            </div>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
}
