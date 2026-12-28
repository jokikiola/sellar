"use client";

import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/app/actions/auth";
import { AuthPanel } from "@/components/auth/auth-panel";
import { GoogleLogo } from "@/components/auth/google-logo";
import { AtIcon, SmsIcon, UserIcon } from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { InputField } from "@/components/ui/input-field";
import { SuccessDialog } from "@/components/ui/success-dialog";
import { safeNextPath } from "@/lib/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CreateAccountPage() {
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
            className="mx-auto flex w-full min-w-0 max-w-[480px] flex-col justify-center rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_24px_70px_rgba(12,23,38,0.06)] sm:rounded-[32px] sm:p-10 desk:max-w-none"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              setPending(true);
              setError(null);
              setNotice(null);
              const formData = new FormData(form);
              formData.set("next", safeNextPath(new URLSearchParams(window.location.search).get("next")));
              const result = await signUp(formData);
              setPending(false);
              if (result?.error) setError(result.error);
              if (result?.message) {
                form.reset();
                setNotice(result.message);
              }
            }}
          >
            <SuccessDialog
              open={Boolean(notice)}
              title="Confirm your email"
              message={notice ?? "Check your email to confirm your account, then sign in."}
              onClose={() => setNotice(null)}
              action={{ href: "/sign-in", label: "Sign in" }}
            />
            <span className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
              New Reader
            </span>
            <h1 className="mt-2 font-display text-[34px] leading-[1.05] text-[color:var(--shop-ink)] sm:text-[40px]">
              Create Account
            </h1>
            <p className="mt-2 font-normal text-[15px] leading-[1.6] text-[color:var(--shop-muted)]">
              Kindly enter the correct details to get started.
            </p>
            <div className="mt-6 flex flex-col gap-5">
              <InputField
                label="Full Name"
                name="name"
                placeholder="Enter your full name"
                icon={<UserIcon size={20} color="currentColor" />}
              />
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
                placeholder="Enter a strong password"
                minLength={8}
                icon={<AtIcon size={20} color="currentColor" />}
              />
              <label className="flex items-start gap-2.5 font-medium text-[14px] leading-[1.5] text-[color:var(--shop-ink-soft)] sm:items-center">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 size-4 shrink-0 rounded border border-[color:var(--shop-line)] accent-[color:var(--shop-accent)] sm:mt-0"
                />
                <span>
                  I agree to{" "}
                  <Link href="/terms" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {error ? (
                <p className="font-medium text-[14px] leading-[18px] text-red-500">{error}</p>
              ) : null}
              <CtaButton type="submit" disabled={pending} className="h-[54px] w-full">
                Create an account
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
                Sign up using Google
              </button>
              <p className="text-center font-medium text-[14.5px] text-[color:var(--shop-ink-soft)]">
                Not new here?{" "}
                <Link href="/sign-in" className="font-bold text-[color:var(--shop-accent)] hover:underline">
                  Sign into your account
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
