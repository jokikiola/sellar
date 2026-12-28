"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PlaceOrderModal } from "@/components/checkout/place-order-modal";
import { CallCallingIcon, CrossIcon, EditIcon, SmsIcon, UnlockIcon, UserIcon } from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { DeliveryAddress } from "@/lib/orders";
import { MIN_PASSWORD_LENGTH, passwordLengthMessage } from "@/lib/password";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type ProfileTab = "about" | "security";
type PasswordStep = "send" | "otp" | "password" | null;

const OTP_LENGTH = 8;
const OTP_RESEND_WAIT = 30;
const emptyOtp = () => Array.from({ length: OTP_LENGTH }, () => "");

export function ProfileView({
  name,
  email,
  phone,
  address,
  format = "hard-copy",
  orderId = null,
}: {
  name: string;
  email: string;
  phone: string;
  address: DeliveryAddress | null;
  format?: string;
  orderId?: string | null;
}) {
  const [tab, setTab] = useState<ProfileTab>("about");
  const [addressOpen, setAddressOpen] = useState(false);
  const [step, setStep] = useState<PasswordStep>(null);
  const [code, setCode] = useState(emptyOtp);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const waitingToResend = resendIn > 0;

  useEffect(() => {
    if (!waitingToResend) return;
    const timer = window.setInterval(() => {
      setResendIn((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [waitingToResend]);

  function closeDialog() {
    if (pending) return;
    setStep(null);
    setError(null);
    setOtpNotice(null);
    setResendIn(0);
    setCode(emptyOtp());
    setPassword("");
    setConfirm("");
    setShowPassword(false);
    setShowConfirm(false);
  }

  async function sendOtp(fromResend = false) {
    if (fromResend && resendIn > 0) return;
    setPending(true);
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setPending(false);
      setError("Sign-in is not available right now.");
      return;
    }
    const { error: otpError } = await supabase.auth.reauthenticate();
    setPending(false);
    if (otpError) {
      setError(otpError.message);
      return;
    }
    setStep("otp");
    setResendIn(OTP_RESEND_WAIT);
    if (fromResend) setOtpNotice("A new code has been sent.");
  }

  function fillOtp(raw: string, start = 0) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const from = digits.length >= OTP_LENGTH ? 0 : start;
    const slice = digits.slice(0, OTP_LENGTH - from);
    setCode((current) => {
      const next = [...current];
      if (digits.length >= OTP_LENGTH) return digits.slice(0, OTP_LENGTH).split("");
      for (let i = 0; i < slice.length; i += 1) next[from + i] = slice[i];
      return next;
    });
    const focusAt = digits.length >= OTP_LENGTH ? OTP_LENGTH - 1 : Math.min(from + slice.length, OTP_LENGTH - 1);
    requestAnimationFrame(() => otpRefs.current[focusAt]?.focus());
  }

  async function savePassword() {
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(passwordLengthMessage);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    const nonce = code.join("");
    if (nonce.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH} digit code from your email.`);
      setStep("otp");
      return;
    }
    setPending(true);
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setPending(false);
      setError("Sign-in is not available right now.");
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password, nonce });
    setPending(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setNotice("Your password has been updated.");
    closeDialog();
  }

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <HeaderNav variant="signedIn" />

      <section className="mx-auto w-full max-w-[1060px] flex-1 px-4 pt-6 pb-16 sm:px-5 sm:pt-8 desk:pt-32">
        <div className="overflow-hidden rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] shadow-[0_24px_70px_rgba(12,23,38,0.06)]">
          {/* Editorial Banner Header */}
          <div
            className="relative h-[140px] w-full overflow-hidden border-b border-[color:var(--shop-line)] sm:h-[168px]"
            style={{ backgroundImage: "var(--shop-hero-overlay)" }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
                backgroundSize: "4.5rem 4.5rem",
              }}
              aria-hidden
            />
            <div className="relative flex h-full items-start justify-between px-6 pt-5 sm:px-9">
              <span className="rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]/85 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-accent)] uppercase">
                Reader Profile
              </span>
            </div>
          </div>

          <div className="px-6 pb-8 sm:px-9 sm:pb-10">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="flex size-[76px] items-center justify-center rounded-full bg-[color:var(--shop-accent)] font-display text-[26px] font-medium leading-none text-[color:var(--shop-accent-contrast)] ring-4 ring-[color:var(--shop-surface)]">
                  {initials(name)}
                </div>
                <div className="pb-1">
                  <h1 className="m-0 font-display text-[26px] leading-[1.1] text-[color:var(--shop-ink)]">
                    {name}
                  </h1>
                  <p className="mt-0.5 text-[13.5px] text-[color:var(--shop-muted)]">{email}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-end gap-7 border-b border-[color:var(--shop-line)]">
              <TabButton active={tab === "about"} onClick={() => setTab("about")}>
                About me
              </TabButton>
              <TabButton active={tab === "security"} onClick={() => setTab("security")}>
                Security
              </TabButton>
            </div>

            {tab === "about" ? (
              <div className="mt-7 flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <ReadOnlyField label="Full name" value={name} icon={<UserIcon size={18} color="currentColor" />} />
                  <ReadOnlyField label="Email address" value={email} icon={<SmsIcon size={18} color="currentColor" />} />
                </div>
                <ReadOnlyField label="Phone number" value={phone || "—"} icon={<CallCallingIcon size={18} color="currentColor" />} />
                <div className="mt-2">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="m-0 font-semibold text-[14px] text-[color:var(--shop-ink)]">Delivery Address</p>
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-[13px] text-[color:var(--shop-accent)] hover:underline"
                      onClick={() => setAddressOpen(true)}
                    >
                      <EditIcon size={16} color="currentColor" />
                      Change delivery address
                    </button>
                  </div>
                  <div className="flex flex-col gap-2.5 rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-5 py-4">
                    <AddressRow label="State" value={address?.state || "—"} />
                    <AddressRow label="City/Town" value={address?.town || "—"} />
                    <AddressRow label="Phone number" value={address?.phone || phone || "—"} />
                    <AddressRow label="Nearest landmark" value={address?.landmark || "—"} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-7">
                <div className="flex flex-col gap-4 rounded-[18px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="m-0 font-display text-[18px] font-medium text-[color:var(--shop-ink)]">
                      Update your password
                    </p>
                    <p className="mt-1 font-normal text-[13.5px] text-[color:var(--shop-muted)]">
                      Change your password using a one-time verification code sent to your email.
                    </p>
                  </div>
                  <CtaButton
                    type="button"
                    variant="outline"
                    className="h-11 px-5 text-[13.5px]"
                    onClick={() => {
                      setError(null);
                      setStep("send");
                    }}
                  >
                    Change password
                  </CtaButton>
                </div>
                {notice ? (
                  <p className="mt-4 font-medium text-[13.5px] text-[color:var(--shop-accent)]">{notice}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />

      {addressOpen ? (
        <PlaceOrderModal
          format={format}
          previous={address}
          startEditing
          orderId={orderId}
          stayOnPage
          onDismiss={() => setAddressOpen(false)}
        />
      ) : null}

      <Dialog open={step !== null} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="z-[80] bg-black/55 supports-backdrop-filter:backdrop-blur-md!"
          className="z-[80] gap-0 rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 text-[color:var(--shop-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.28)] ring-0 sm:max-w-[420px]"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[color:var(--shop-line)] pb-3.5">
            <DialogTitle className="m-0 font-display text-[20px] text-[color:var(--shop-ink)]">
              {step === "send" ? "Send OTP" : step === "otp" ? "Verify OTP" : "Change password"}
            </DialogTitle>
            <DialogClose
              aria-label="Close"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]"
            >
              <CrossIcon size={15} color="currentColor" />
            </DialogClose>
          </div>

          {step === "send" ? (
            <>
              <p className="m-0 font-normal text-[14px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
                We will send a One-Time-Password to your registered email address so you can update your password.
              </p>
              {error ? <p className="mt-3 font-medium text-[13px] text-red-500">{error}</p> : null}
              <div className="mt-6 flex items-center justify-end gap-4">
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 font-medium text-[14px] text-[color:var(--shop-muted)]"
                  onClick={closeDialog}
                >
                  Cancel
                </button>
                <CtaButton type="button" disabled={pending} className="h-[42px] px-5 text-[14px]" onClick={() => void sendOtp()}>
                  Proceed
                </CtaButton>
              </div>
            </>
          ) : null}

          {step === "otp" ? (
            <>
              <p className="m-0 font-medium text-[14px] text-[color:var(--shop-ink)]">Enter verification code</p>
              <p className="mt-1 font-normal text-[13px] text-[color:var(--shop-muted)]">
                We have sent an 8 digit code to {maskEmail(email)}
              </p>
              <div className="mt-4 flex justify-between gap-2">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(node) => { otpRefs.current[index] = node; }}
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    autoFocus={index === 0}
                    maxLength={OTP_LENGTH}
                    value={digit}
                    aria-label={`Digit ${index + 1}`}
                    className="h-[44px] w-full rounded-[10px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-center font-semibold text-[16px] text-[color:var(--shop-ink)] outline-none focus:border-[color:var(--shop-accent)]"
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "");
                      if (digits.length > 1) {
                        fillOtp(digits, index);
                        return;
                      }
                      const next = digits.slice(-1);
                      setCode((current) => current.map((item, itemIndex) => (itemIndex === index ? next : item)));
                      if (next && otpRefs.current[index + 1]) otpRefs.current[index + 1]?.focus();
                    }}
                    onPaste={(event) => {
                      const text = event.clipboardData.getData("text");
                      if (!/\d/.test(text)) return;
                      event.preventDefault();
                      fillOtp(text, index);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Backspace" && !code[index] && otpRefs.current[index - 1]) {
                        otpRefs.current[index - 1]?.focus();
                      }
                    }}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                {otpNotice && !error ? (
                  <p className="m-0 font-medium text-[13px] text-[color:var(--shop-accent)]">{otpNotice}</p>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  disabled={pending || resendIn > 0}
                  className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[13px] text-[color:var(--shop-accent)] disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => {
                    if (pending || resendIn > 0) return;
                    setCode(emptyOtp());
                    setOtpNotice(null);
                    otpRefs.current[0]?.focus();
                    void sendOtp(true);
                  }}
                >
                  {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
                </button>
              </div>
              {error ? <p className="mt-3 font-medium text-[13px] text-red-500">{error}</p> : null}
              <CtaButton
                type="button"
                className="mt-5 h-[48px] w-full"
                onClick={() => {
                  if (code.join("").length !== OTP_LENGTH) {
                    setError(`Enter the ${OTP_LENGTH} digit code from your email.`);
                    return;
                  }
                  setError(null);
                  setStep("password");
                }}
              >
                Continue
              </CtaButton>
            </>
          ) : null}

          {step === "password" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void savePassword();
              }}
            >
              <PasswordField
                label="New password"
                placeholder="Enter new password"
                value={password}
                shown={showPassword}
                onChange={setPassword}
                onToggle={() => setShowPassword((value) => !value)}
              />
              <div className="mt-4">
                <PasswordField
                  label="Confirm password"
                  placeholder="Confirm password"
                  value={confirm}
                  shown={showConfirm}
                  onChange={setConfirm}
                  onToggle={() => setShowConfirm((value) => !value)}
                />
              </div>
              {error ? <p className="mt-3 font-medium text-[13px] text-red-500">{error}</p> : null}
              <CtaButton type="submit" disabled={pending} className="mt-5 h-[48px] w-full">
                Change password
              </CtaButton>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-pointer border-0 border-b-2 border-solid bg-transparent px-0 pb-2.5 font-semibold text-[14px] transition-colors",
        active
          ? "border-[color:var(--shop-accent)] text-[color:var(--shop-accent)]"
          : "border-transparent text-[color:var(--shop-muted)] hover:text-[color:var(--shop-ink)]",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function ReadOnlyField({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-semibold text-[13.5px] text-[color:var(--shop-ink)]">{label}</span>
      <span className="relative block">
        <input
          readOnly
          value={value}
          className="h-[48px] w-full rounded-[12px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 pr-10 font-normal text-[14px] text-[color:var(--shop-ink)] outline-none"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[color:var(--shop-muted)]">
          {icon}
        </span>
      </span>
    </label>
  );
}

function AddressRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="font-normal text-[13px] text-[color:var(--shop-muted)]">{label}</p>
      <p className="max-w-[260px] text-right font-medium text-[13.5px] text-[color:var(--shop-ink)]">{value}</p>
    </div>
  );
}

function PasswordField({
  label,
  placeholder,
  value,
  shown,
  onChange,
  onToggle,
}: {
  label: string;
  placeholder: string;
  value: string;
  shown: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-semibold text-[13.5px] text-[color:var(--shop-ink)]">{label}</span>
      <span className="relative block">
        <input
          type={shown ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          autoComplete="new-password"
          onChange={(event) => onChange(event.target.value)}
          className="h-[48px] w-full rounded-[12px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 pr-10 font-normal text-[14px] text-[color:var(--shop-ink)] outline-none placeholder:text-[color:var(--shop-muted)] focus:border-[color:var(--shop-accent)]"
        />
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 text-[color:var(--shop-muted)]"
          onClick={onToggle}
        >
          <UnlockIcon size={18} color="currentColor" />
        </button>
      </span>
    </label>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "•";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(6, local.length - 2))}@${domain}`;
}
