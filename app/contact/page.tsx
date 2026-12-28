import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { CallCallingIcon, LocationIcon } from "@/components/icons";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { createClient } from "@/lib/supabase/server";

async function SignedInEnquiryForm() {
  await connection();
  let name = "";
  let email = "";
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .maybeSingle();
      name = String(profile?.full_name ?? user.user_metadata?.full_name ?? "").trim();
      email = String(profile?.email ?? user.email ?? "").trim();
    }
  } catch (error) {
    unstable_rethrow(error);
    name = "";
    email = "";
  }
  return <EnquiryForm defaultName={name} defaultEmail={email} />;
}

export default function ContactPage() {
  return (
    <div className="relative w-full bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      {/* Editorial Masthead */}
      <div
        className="relative overflow-hidden border-b border-[color:var(--shop-line)]"
        style={{ backgroundImage: "var(--shop-hero-overlay)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-55"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--shop-line) 1px, transparent 1px), linear-gradient(to bottom, var(--shop-line) 1px, transparent 1px)",
            backgroundSize: "6rem 6rem",
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 35%, black 30%, transparent 100%)",
          }}
          aria-hidden
        />
        <HeaderNav />

        <div className="relative mx-auto max-w-[1280px] px-4 pt-6 pb-10 sm:px-5 sm:pt-8 sm:pb-16 desk:pt-32">
          <div className="flex flex-col gap-2 border-y border-[color:var(--shop-line)] py-3 text-[10px] font-semibold tracking-[0.14em] text-[color:var(--shop-muted)] uppercase sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:text-[11px] sm:tracking-[0.18em]">
            <span>Reader Desk &amp; Support</span>
            <span>Direct Correspondence</span>
          </div>

          <div className="mt-8 max-w-[44rem] min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              01 / Contact Us
            </p>
            <h1 className="mt-3 font-display text-[32px] leading-[1.06] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[48px] desk:text-[56px]">
              Reach the Bookstore Desk
            </h1>
            <p className="mt-4 text-[15px] leading-[1.7] text-[color:var(--shop-ink-soft)] sm:text-[16px]">
              Our goal is to provide you with the best possible support and assistance. Don&apos;t
              hesitate to reach out with any questions, order enquiries, or bulk requests.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Body */}
      <section className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-8 px-4 py-12 sm:px-5 sm:py-14 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-10 desk:grid-cols-[420px_minmax(0,1fr)] desk:gap-16 desk:py-20">
        {/* Left: Reach Us Architectural Card */}
        <div className="flex min-w-0 flex-col justify-between rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] p-5 sm:rounded-[28px] sm:p-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--shop-accent-soft)] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[color:var(--shop-accent)] uppercase">
              Direct Channels
            </span>
            <h2 className="mt-4 font-display text-[28px] leading-[1.15] text-[color:var(--shop-ink)]">
              Reach us via
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[color:var(--shop-muted)]">
              You can also reach us directly through our office desk or phone line.
            </p>

            <div className="mt-8 flex flex-col gap-6 border-t border-[color:var(--shop-line)] pt-7">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
                  <LocationIcon size={20} color="currentColor" />
                </span>
                <div>
                  <p className="font-display text-[18px] font-medium text-[color:var(--shop-ink)]">
                    Office
                  </p>
                  <p className="mt-1 text-[14.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
                    Come say hello to us at Jabi lake mall, Abuja Nigeria
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-accent)]">
                  <CallCallingIcon size={20} color="currentColor" />
                </span>
                <div>
                  <p className="font-display text-[18px] font-medium text-[color:var(--shop-ink)]">
                    Call
                  </p>
                  <p className="mt-1 text-[14.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
                    081324242252
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[color:var(--shop-muted)] uppercase">
              Dispatch Hours
            </p>
            <p className="mt-1 text-[13.5px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
              Monday – Saturday · Print orders dispatch within 24–48 hours; digital PDF editions unlock immediately after Paystack confirmation.
            </p>
          </div>
        </div>

        {/* Right: Enquiry Form Card */}
        <div className="min-w-0 rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_24px_70px_rgba(12,23,38,0.06)] sm:rounded-[28px] sm:p-10">
          <Suspense fallback={<EnquiryForm />}>
            <SignedInEnquiryForm />
          </Suspense>
        </div>
      </section>

      <Footer />
    </div>
  );
}
