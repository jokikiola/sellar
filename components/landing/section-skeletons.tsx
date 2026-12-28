import { Skeleton } from "@/components/ui/skeleton";

export function HeroSkeleton() {
  return (
    <section className="flex w-full flex-col items-center gap-5 bg-[color:var(--shop-bg)] px-5 pt-8 pb-10">
      <div className="flex w-full max-w-[1280px] items-center justify-between">
        <Skeleton className="h-8 w-28" />
        <div className="hidden gap-4 desk:flex">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-16" />
          ))}
        </div>
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-4 w-40" />
      <Skeleton className="h-14 w-full max-w-[420px]" />
      <Skeleton className="h-4 w-full max-w-[520px]" />
      <Skeleton className="h-4 w-full max-w-[460px]" />
      <Skeleton className="h-12 w-40 rounded-full" />
      <div className="mt-4 grid h-[280px] w-full max-w-[902px] grid-cols-2 gap-3 sm:h-[360px]">
        <Skeleton className="h-full rounded-[24px]" />
        <Skeleton className="h-full rounded-[24px]" />
      </div>
    </section>
  );
}

export function FormatsSkeleton() {
  return (
    <section className="w-full bg-[color:var(--shop-bg-deep)] px-5 py-16">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
        <Skeleton className="h-9 w-72" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex w-full gap-5 rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6">
              <Skeleton className="h-[220px] w-[160px] shrink-0 rounded-[16px]" />
              <div className="flex flex-1 flex-col gap-3 py-2">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-10 w-36 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AuthorSkeleton() {
  return (
    <section className="w-full bg-[color:var(--shop-bg-deep)] px-5 py-16">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col-reverse items-center gap-8 md:flex-row">
        <div className="flex w-full flex-col gap-3">
          <Skeleton className="h-8 w-48" />
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </div>
        <Skeleton className="h-[340px] w-full max-w-[360px] shrink-0 rounded-[28px]" />
      </div>
    </section>
  );
}

export function FaqSkeleton() {
  return (
    <section className="w-full bg-[color:var(--shop-surface)] px-5 py-16">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 desk:flex-row">
        <div className="flex w-full flex-col gap-3 desk:w-[320px]">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-4/5" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="flex w-full flex-col gap-3">
          <Skeleton className="h-24 w-full rounded-[20px]" />
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-[20px]" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutBookSkeleton() {
  return (
    <section className="w-full bg-[color:var(--shop-bg)] px-5 py-16">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col-reverse items-center gap-8 md:flex-row">
          <div className="flex w-full flex-col gap-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
          <Skeleton className="h-[258px] w-[185px] shrink-0 rounded-[16px]" />
        </div>
      </div>
    </section>
  );
}

export function FooterSkeleton() {
  return (
    <footer className="w-full bg-[color:var(--shop-bg-deep)] px-5 py-12">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
        <div className="flex flex-wrap gap-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-24" />
          ))}
        </div>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
    </footer>
  );
}

export function LandingSkeleton() {
  return (
    <>
      <HeroSkeleton />
      <FormatsSkeleton />
      <AboutBookSkeleton />
      <AuthorSkeleton />
      <FaqSkeleton />
      <FooterSkeleton />
    </>
  );
}

export function AccountPageSkeleton({ titleWidth = "w-32" }: { titleWidth?: string }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full bg-[color:var(--shop-bg)] pb-16">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 pt-6">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <div className="mx-auto w-full max-w-[1132px] px-4 pt-12">
        <Skeleton className={`h-8 ${titleWidth}`} />
        <div className="mt-6 flex gap-3">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
        <div className="mt-6 flex flex-col gap-4 lg:flex-row">
          <div className="flex flex-1 flex-col gap-4">
            <Skeleton className="h-28 w-full rounded-[20px]" />
            <Skeleton className="h-28 w-full rounded-[20px]" />
          </div>
          <Skeleton className="h-80 w-full rounded-[24px] lg:w-[360px]" />
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="relative mx-auto min-h-dvh w-full bg-[color:var(--shop-bg)]">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 pt-6">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <div className="mx-auto w-full max-w-[760px] px-4 pt-16">
        <Skeleton className="h-8 w-28" />
        <div className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-12 w-full rounded-[12px]" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-12 w-full rounded-[12px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutCardSkeleton() {
  return (
    <div className="w-full max-w-[480px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-6 py-7 shadow-[0_24px_70px_rgba(12,23,38,0.06)]">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="mt-5 h-36 w-full rounded-[16px]" />
      <div className="mt-4 flex items-center gap-3">
        <Skeleton className="h-12 w-9" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
      <Skeleton className="mt-6 h-12 w-full rounded-full" />
    </div>
  );
}

export function DownloadSkeleton() {
  return (
    <div className="relative mx-auto min-h-dvh w-full bg-[color:var(--shop-bg)]">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 pt-6">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <div className="mx-auto mt-12 w-full max-w-[680px] rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 sm:p-10">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-5 h-12 w-full rounded-[14px]" />
        <div className="mt-5 flex flex-col gap-4 sm:flex-row">
          <Skeleton className="mx-auto h-[210px] w-[150px] rounded-[8px]" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-11 w-40 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
