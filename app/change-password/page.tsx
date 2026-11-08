"use client";

import Link from "next/link";
import { useState } from "react";
import { changePassword, sendPasswordOtp } from "@/app/actions/auth";
import { ArrowLeftIcon } from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { InputField } from "@/components/ui/input-field";

export default function ChangePasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <HeaderNav variant="signedIn" />
      <section className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 pt-6 pb-16 sm:px-5 sm:pt-8 desk:pt-32">
        <div className="w-full max-w-[500px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 shadow-[0_24px_70px_rgba(12,23,38,0.06)] sm:p-9">
          <div className="flex items-center gap-3">
            <Link
              href="/home"
              aria-label="Back"
              className="flex size-9 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)] transition-colors hover:border-[color:var(--shop-accent)]"
            >
              <ArrowLeftIcon size={18} color="currentColor" />
            </Link>
            <div>
              <span className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
                Account Security
              </span>
              <h1 className="m-0 font-display text-[26px] leading-[1.1] text-[color:var(--shop-ink)]">
                Change password
              </h1>
            </div>
          </div>
          <p className="mt-4 font-normal text-[14.5px] leading-[1.6] text-[color:var(--shop-muted)]">
            We will send an 8 digit code to your email before you can set a new password.
          </p>
          <form
            className="mt-6 flex flex-col gap-5"
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              setError(null);
              setNotice(null);
              const result = await changePassword(new FormData(event.currentTarget));
              setPending(false);
              if (result?.error) setError(result.error);
              if (result?.message) {
                setNotice(result.message);
                setCodeSent(false);
                event.currentTarget.reset();
              }
            }}
          >
            <InputField
              label="Email code"
              name="nonce"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="8 digit code"
              required
            />
            <InputField
              label="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Enter a new password"
              required
            />
            <InputField
              label="Confirm password"
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Re-enter the new password"
              required
            />
            {error ? <p className="m-0 text-[14px] text-red-500">{error}</p> : null}
            {notice ? <p className="m-0 text-[14px] text-[color:var(--shop-accent)]">{notice}</p> : null}
            <CtaButton
              type="button"
              variant="outline"
              disabled={pending}
              className="h-[52px] w-full"
              onClick={async () => {
                setPending(true);
                setError(null);
                setNotice(null);
                const result = await sendPasswordOtp();
                setPending(false);
                if (result?.error) {
                  setError(result.error);
                  return;
                }
                setCodeSent(true);
                setNotice(result?.message ?? "We sent an 8 digit code to your email.");
              }}
            >
              Send code
            </CtaButton>
            <CtaButton type="submit" disabled={pending || !codeSent} className="h-[52px] w-full">
              Update password
            </CtaButton>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
}
