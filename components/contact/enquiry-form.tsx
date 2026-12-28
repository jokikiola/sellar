"use client";

import { useState } from "react";
import { submitEnquiry } from "@/app/actions/enquiries";
import {
  DocumentTextIcon,
  MessageTextIcon,
  SmsIcon,
  UserIcon,
} from "@/components/icons";
import { CtaButton } from "@/components/landing/cta-button";
import { InputField, TextAreaField } from "@/components/ui/input-field";
import { SuccessDialog } from "@/components/ui/success-dialog";

export function EnquiryForm({
  defaultName = "",
  defaultEmail = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="flex w-full flex-col"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setPending(true);
        setError(null);
        setNotice(null);
        const result = await submitEnquiry(new FormData(form));
        setPending(false);
        if (result.error) setError(result.error);
        if (result.message) {
          form.reset();
          setNotice(result.message);
        }
      }}
    >
      <SuccessDialog
        open={Boolean(notice)}
        title="Message sent"
        message={notice ?? "Your enquiry has been sent. We will get back to you soon."}
        onClose={() => setNotice(null)}
      />
      <div className="flex flex-col gap-2 border-b border-[color:var(--shop-line)] pb-5">
        <span className="text-[11px] font-semibold tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
          Written Enquiry
        </span>
        <h2 className="m-0 font-display text-[28px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[32px]">
          Enquiry Form
        </h2>
        <p className="font-normal text-[15px] leading-[1.6] text-[color:var(--shop-muted)]">
          Kindly fill this form with the correct details and we will get back to you as soon as possible.
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-5">
        <InputField
          label="Full Name"
          name="name"
          placeholder="Enter your full name"
          defaultValue={defaultName}
          autoComplete="name"
          icon={<UserIcon size={20} color="currentColor" />}
        />
        <InputField
          label="Email Address"
          name="email"
          type="email"
          placeholder="Enter your email address"
          defaultValue={defaultEmail}
          autoComplete="email"
          icon={<SmsIcon size={20} color="currentColor" />}
        />
        <InputField
          label="Subject"
          name="subject"
          placeholder="Enter the subject of your message"
          icon={<DocumentTextIcon size={20} color="currentColor" />}
        />
        <TextAreaField
          label="Message"
          name="message"
          placeholder="Enter your message"
          icon={<MessageTextIcon size={20} color="currentColor" />}
        />
        {error ? (
          <p className="font-medium text-[14px] leading-[18px] text-red-500">{error}</p>
        ) : null}
        <CtaButton type="submit" disabled={pending} className="mt-2 h-[54px] w-full">
          Submit
        </CtaButton>
      </div>
    </form>
  );
}
