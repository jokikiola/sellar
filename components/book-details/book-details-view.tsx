"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  BoxIcon,
  BuyIcon,
  CrossIcon,
  DocumentDownloadIcon,
  LockIcon,
  PlusIcon,
  StarFilledIcon,
  TickCircleIcon,
} from "@/components/icons";
import { PlaceOrderModal } from "@/components/checkout/place-order-modal";
import { BookCover } from "@/components/landing/book-cover";
import { CtaButton, CtaLink } from "@/components/landing/cta-button";
import { Footer } from "@/components/landing/footer";
import { HeaderNav } from "@/components/landing/header-nav";
import { WriteReviewDialog } from "@/components/landing/review-cards";
import { BookColorSync } from "@/components/theme/book-color-sync";
import { formatDay, formatNgn } from "@/lib/money";
import type { DeliveryAddress } from "@/lib/orders";
import type { BookProduct } from "@/lib/products";
import {
  areSameBook,
  displayAbout,
  formatKindLabel,
  getCleanBookTitle,
  groupCatalogBooks,
} from "@/lib/products";
import type { BookReview } from "@/lib/reviews";
import { averageRating, isReviewForBook, reviewInitials } from "@/lib/reviews";
import { cn } from "@/lib/utils";

type BookDetailsViewProps = {
  products: BookProduct[];
  selectedSlug?: string;
  covers: {
    front: string | null;
    back: string | null;
    design: string | null;
  };
  paragraphs?: string[] | null;
  previous?: DeliveryAddress | null;
  signedIn?: boolean;
  initialOrderOpen?: boolean;
  orderId?: string | null;
  startEditing?: boolean;
  reviews?: BookReview[];
};

const defaultBookAbout = [
  "What if the one who knows you completely is also the one who understands you most? In a world that often demands performance and masks, this book is an invitation to exhale and rediscover the wonder of being genuinely seen by God.",
  "Drawing from heartfelt storytelling, profound reflection, and vulnerable personal experiences, readers are guided through the quiet ache of human loneliness toward the transformative intimacy of divine love. This book is not merely an intellectual exploration of faith—it is a deeply personal companion for anyone who has ever wrestled with questions of identity, shame, or spiritual restlessness.",
  "Across its pages, you will learn to release the burden of earning affection, confront the hidden fears of exposure, and rest in the soul-anchoring certainty that your entire story is sacred and completely known in the presence of grace.",
];

const chapterHighlights = [
  {
    number: "01",
    title: "The Ache to Be Seen",
    description: "Unpacking the universal longing for true connection and why human applause never truly satisfies the soul.",
  },
  {
    number: "02",
    title: "Behind the Masks",
    description: "Dismantling the subtle armors of perfectionism, fear, and performance we build to protect ourselves.",
  },
  {
    number: "03",
    title: "The Gaze of Compassion",
    description: "Discovering how God looks upon your unspoken wounds with healing empathy rather than judgment.",
  },
  {
    number: "04",
    title: "Sacred Vulnerability",
    description: "Practical guidance on honest, unfiltered communion with God that transforms daily anxiety into peace.",
  },
  {
    number: "05",
    title: "Living Fully Known",
    description: "Stepping into bold spiritual freedom, healthy boundaries, and authentic relationship with others.",
  },
];

const detailFaqs = [
  {
    question: "How long does delivery take for the hard copy?",
    answer:
      "For orders within Lagos, delivery typically takes 1 to 2 business days. For other states across Nigeria, delivery takes 2 to 4 business days. You will receive an SMS and tracking update once dispatched.",
  },
  {
    question: "How will I receive the E-copy?",
    answer:
      "The digital e-copy is available for instant download immediately after successful payment. You can read it in high-resolution PDF format on any smartphone, tablet, Kindle, or computer.",
  },
  {
    question: "Is payment secure on this platform?",
    answer:
      "Yes, 100%. All transactions are processed through Paystack using industry-standard 256-bit SSL encryption. We accept Debit/Credit Cards, Bank Transfers, and USSD.",
  },
  {
    question: "Can I order multiple copies for a book club or study group?",
    answer:
      "Yes! You can adjust the quantity during checkout, or reach out directly to our support team for bulk distribution inquiries.",
  },
];

export function BookDetailsView({
  products,
  selectedSlug = "hard-copy",
  covers,
  paragraphs = null,
  previous = null,
  signedIn = false,
  initialOrderOpen = false,
  orderId = null,
  startEditing = false,
  reviews = [],
}: BookDetailsViewProps) {
  const [activeSlug, setActiveSlug] = useState<string>(() => {
    const found = products.find((p) => p.slug === selectedSlug);
    return found ? found.slug : products[0]?.slug ?? "hard-copy";
  });
  const [coverView, setCoverView] = useState<"front" | "back" | "design">("front");
  const [orderModalOpen, setOrderModalOpen] = useState(initialOrderOpen);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [writingReview, setWritingReview] = useState(false);

  useEffect(() => {
    if (selectedSlug) {
      const found = products.find((p) => p.slug === selectedSlug);
      if (found && found.slug !== activeSlug) {
        setActiveSlug(found.slug);
        setCoverView("front");
      }
    }
  }, [selectedSlug, products]);

  const activeProduct = products.find((p) => p.slug === activeSlug) ?? products[0];
  const isHardCopy = activeProduct?.kind === "hard_copy";

  const bookReviews = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    return reviews.filter((r) => isReviewForBook(r, activeProduct));
  }, [reviews, activeProduct]);

  const reviewScore = useMemo(() => {
    return averageRating(bookReviews);
  }, [bookReviews]);

  const bookFormats = useMemo(() => {
    if (!activeProduct) return [];
    const matched = products.filter((p) => areSameBook(p, activeProduct));
    const sorted = [...matched].sort(
      (left, right) => Number(left.kind === "e_copy") - Number(right.kind === "e_copy"),
    );
    return sorted.length > 0 ? sorted : [activeProduct];
  }, [products, activeProduct]);

  const otherBooks = useMemo(() => {
    if (!activeProduct) return [];
    return groupCatalogBooks(products).filter(
      (book) => !book.formats.some((format) => areSameBook(format, activeProduct)),
    );
  }, [products, activeProduct]);

  const handleSelectFormat = (slug: string) => {
    setActiveSlug(slug);
    setCoverView("front");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("slug", slug);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const bookTitle = getCleanBookTitle(activeProduct?.name, activeProduct?.slug);

  const isSacredBook =
    activeProduct?.slug === "hard-copy" ||
    activeProduct?.slug === "e-copy" ||
    bookTitle.toLowerCase().includes("sacred");

  const productAbout = displayAbout(activeProduct);
  const fallbackFormatAbout = bookFormats
    .map((f) => displayAbout(f))
    .find((ab): ab is string[] => Boolean(ab && ab.length > 0));

  const aboutText =
    productAbout && productAbout.length > 0
      ? productAbout
      : fallbackFormatAbout && fallbackFormatAbout.length > 0
        ? fallbackFormatAbout
        : activeProduct?.description
          ? [activeProduct.description]
          : paragraphs && paragraphs.length > 0
            ? paragraphs
            : defaultBookAbout;

  const authorName =
    activeProduct?.authorName?.trim() ||
    bookFormats.find((f) => f.authorName?.trim())?.authorName?.trim() ||
    (isSacredBook ? "Funke Allen" : "Bookstore Author");

  const authorBioText =
    activeProduct?.authorBio?.trim() ||
    bookFormats.find((f) => f.authorBio?.trim())?.authorBio?.trim();

  const authorBioParagraphs = authorBioText
    ? authorBioText
        .split(/\n{2,}|\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [
        `${authorName} is an inspiring author whose writing is rooted in the belief that every story carries profound meaning and value. With a deep appreciation for thoughtful storytelling, personal transformation, and authentic spiritual walking, their work explores the quiet moments that shape who we are.`,
        `Through books like "${bookTitle}", ${authorName} invites readers to reflect, heal, and encounter deeper truth with clarity and compassion.`,
      ];

  const authorPhoto =
    activeProduct?.authorPhotoUrl ||
    bookFormats.find((f) => f.authorPhotoUrl)?.authorPhotoUrl ||
    "/images/author.jpg";

  const currentFront =
    activeProduct?.frontCoverUrl ||
    bookFormats.find((f) => f.frontCoverUrl)?.frontCoverUrl ||
    activeProduct?.designCoverUrl ||
    bookFormats.find((f) => f.designCoverUrl)?.designCoverUrl ||
    (isSacredBook ? covers.front : null);

  const currentBack =
    activeProduct?.backCoverUrl ||
    bookFormats.find((f) => f.backCoverUrl)?.backCoverUrl ||
    (isSacredBook ? covers.back : null);

  const currentDesign =
    activeProduct?.designCoverUrl ||
    bookFormats.find((f) => f.designCoverUrl)?.designCoverUrl ||
    (isSacredBook ? covers.design : null);

  const currentCoverUrl =
    coverView === "front"
      ? currentFront
      : coverView === "back"
        ? currentBack || currentFront
        : currentDesign || currentFront;

  const dynamicSpecs = [
    { label: "Book Title", value: bookTitle },
    { label: "Author", value: authorName },
    {
      label: "Format",
      value: isHardCopy ? "Hardcover Physical Copy" : "Digital PDF (Instant Download)",
    },
    { label: "Edition", value: activeProduct?.name || bookTitle },
    { label: "Price", value: formatNgn(activeProduct?.priceKobo ?? 0) },
    ...(isHardCopy
      ? [{ label: "Nationwide Delivery", value: formatNgn(activeProduct?.deliveryFeeKobo ?? 0) }]
      : []),
    { label: "Language", value: "English" },
    { label: "Availability", value: "In Stock & Ready" },
  ];

  const activeHighlights = isSacredBook
    ? chapterHighlights
    : [
        {
          number: "01",
          title: "Foundations & Vision",
          description: "Unpacking the key premise and core truths that set the trajectory for this inspiring work.",
        },
        {
          number: "02",
          title: "Navigating Real Challenges",
          description: "Overcoming hurdles, confronting inner questions, and gaining clarity amidst life's complexities.",
        },
        {
          number: "03",
          title: "Transformative Perspectives",
          description: "Fresh insight and practical principles that shift how you view your purpose and relationships.",
        },
        {
          number: "04",
          title: "Daily Application & Growth",
          description: "Actionable reflections to integrate these lessons seamlessly into your everyday walking.",
        },
      ];

  return (
    <div className="relative w-full bg-[color:var(--shop-bg)] text-[color:var(--shop-ink)]">
      <BookColorSync coverUrl={currentFront || currentDesign} />
      <HeaderNav variant={signedIn ? "signedIn" : "unsigned"} />

      {/* Editorial Breadcrumb Masthead */}
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 pb-4 sm:px-5 sm:pt-6 desk:pt-32">
        <div className="flex flex-col gap-3 border-y border-[color:var(--shop-line)] py-3 text-[12px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-2 font-medium text-[color:var(--shop-muted)]"
          >
            <Link href="/" className="text-[color:var(--shop-accent)] transition-colors hover:underline">
              Home
            </Link>
            <span>/</span>
            <span>Bookstore</span>
            <span>/</span>
            <span className="min-w-0 truncate font-semibold text-[color:var(--shop-ink)]">{bookTitle}</span>
          </nav>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[color:var(--shop-accent)] transition-colors hover:underline"
          >
            <ArrowLeftIcon size={15} color="currentColor" />
            <span>Back to landing page</span>
          </Link>
        </div>
      </div>

      {/* Main Book Overview & Ordering Hero Section */}
      <section className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-5 sm:py-8 desk:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Cover Gallery & Presentation */}
          <div className="flex min-w-0 flex-col items-center lg:col-span-5 lg:items-start">
            <div className="relative flex w-full max-w-[440px] flex-col items-center rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4 shadow-[0_24px_70px_rgba(12,23,38,0.08)] sm:rounded-[28px] sm:p-8">
              <div className="mb-4 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-accent-soft)] px-3 py-1 font-semibold text-[10px] tracking-[0.12em] text-[color:var(--shop-accent)] uppercase sm:px-3.5 sm:text-[11px] sm:tracking-[0.14em]">
                <span className="size-1.5 shrink-0 rounded-full bg-[color:var(--shop-accent)]" />
                Official Bookstore Edition
              </div>

              {/* Arch Book Plinth Frame */}
              <div className="relative my-3 flex h-[300px] w-full max-w-[240px] items-center justify-center overflow-hidden rounded-t-[120px] rounded-b-[18px] border border-[color:var(--shop-line)] bg-[linear-gradient(180deg,var(--shop-bg-deep)_0%,var(--shop-surface-muted)_100%)] p-4 shadow-inner sm:h-[400px] sm:max-w-[280px] sm:rounded-t-[140px] sm:p-5">
                <BookCover
                  src={currentCoverUrl}
                  width={235}
                  height={335}
                  alt={`Cover view: ${coverView}`}
                  className="h-full w-full object-contain drop-shadow-[0_20px_36px_rgba(0,0,0,0.28)]"
                />
              </div>

              {/* Cover Angle Selector */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setCoverView("front")}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 font-semibold text-[12px] transition-all sm:px-3.5",
                    coverView === "front"
                      ? "bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)] shadow-sm"
                      : "border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink-soft)] hover:text-[color:var(--shop-ink)]",
                  )}
                >
                  Front Cover
                </button>
                {currentBack ? (
                  <button
                    type="button"
                    onClick={() => setCoverView("back")}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1.5 font-semibold text-[12px] transition-all sm:px-3.5",
                      coverView === "back"
                        ? "bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)] shadow-sm"
                        : "border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink-soft)] hover:text-[color:var(--shop-ink)]",
                    )}
                  >
                    Back Cover
                  </button>
                ) : null}
                {currentDesign ? (
                  <button
                    type="button"
                    onClick={() => setCoverView("design")}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1.5 font-semibold text-[12px] transition-all sm:px-3.5",
                      coverView === "design"
                        ? "bg-[color:var(--shop-accent)] text-[color:var(--shop-accent-contrast)] shadow-sm"
                        : "border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] text-[color:var(--shop-ink-soft)] hover:text-[color:var(--shop-ink)]",
                    )}
                  >
                    Artwork
                  </button>
                ) : null}
              </div>
            </div>

            {/* Quick Guarantees Box */}
            <div className="mt-5 flex w-full max-w-[440px] flex-col gap-3 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 text-[13px] text-[color:var(--shop-ink-soft)]">
              <div className="flex items-center gap-2.5">
                <TickCircleIcon size={18} color="var(--shop-accent)" />
                <span>Verified genuine print &amp; direct author copies</span>
              </div>
              <div className="flex items-center gap-2.5">
                <BoxIcon size={18} color="var(--shop-accent)" />
                <span>Doorstep delivery nationwide across Nigeria</span>
              </div>
              <div className="flex items-center gap-2.5">
                <LockIcon size={18} color="var(--shop-accent)" />
                <span>Secure payment powered by Paystack</span>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Format Options & Place Order Action */}
          <div className="flex min-w-0 w-full flex-col items-start lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="rounded-full bg-[color:var(--shop-accent-soft)] px-3 py-1 font-semibold text-[10px] tracking-[0.12em] text-[color:var(--shop-accent)] uppercase sm:text-[11px] sm:tracking-[0.14em]">
                {isHardCopy ? "Physical Hardcover Edition" : "Digital E-Book Edition"}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarFilledIcon
                      key={i}
                      size={16}
                      color={i < Math.round(bookReviews.length > 0 ? reviewScore : 5) ? "#f4c542" : "var(--shop-line)"}
                    />
                  ))}
                </div>
                <span className="font-semibold text-[13px] text-[color:var(--shop-ink)]">
                  {bookReviews.length > 0 ? reviewScore.toFixed(1) : "5.0"}
                </span>
                <span className="text-[13px] text-[color:var(--shop-muted)]">
                  {bookReviews.length > 0
                    ? `(${bookReviews.length} ${bookReviews.length === 1 ? "reader review" : "reader reviews"})`
                    : "(Verified reader rating)"}
                </span>
              </div>
            </div>

            <h1 className="mt-3 w-full font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[color:var(--shop-ink)] sm:text-[42px] desk:text-[54px]">
              {bookTitle}
            </h1>
            <p className="mt-2 font-medium text-[16px] text-[color:var(--shop-muted)] sm:text-[17px]">
              Written by{" "}
              <a href="#about-author" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                {authorName}
              </a>
            </p>

            <blockquote className="mt-5 w-full rounded-[16px] border-l-4 border-[color:var(--shop-accent)] bg-[color:var(--shop-surface)] p-4 font-display text-[16px] leading-[1.55] italic text-[color:var(--shop-ink-soft)]">
              &ldquo;{activeProduct?.description || "An inspiring book crafted to touch the heart and transform the mind."}&rdquo;
            </blockquote>

            {/* Format Selection Section */}
            <div className="mt-8 w-full min-w-0">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <h3 className="font-display text-[18px] font-medium text-[color:var(--shop-ink)] sm:text-[20px]">
                  {bookFormats.length > 1 ? "Available formats for this book:" : "Available format:"}
                </h3>
                <span className="text-[12.5px] text-[color:var(--shop-muted)]">
                  {bookFormats.length > 1 ? "Select format to order" : "Selected edition"}
                </span>
              </div>

              <div
                className={cn(
                  "mt-3.5 grid grid-cols-1 gap-3.5",
                  bookFormats.length > 1 ? "sm:grid-cols-2" : "max-w-[420px] sm:grid-cols-1",
                )}
              >
                {bookFormats.map((product) => {
                  const isSelected = activeProduct?.slug === product.slug;
                  return (
                    <button
                      key={product.slug}
                      type="button"
                      onClick={() => handleSelectFormat(product.slug)}
                      className={cn(
                        "relative flex cursor-pointer flex-col items-start rounded-[20px] border-2 p-5 text-left transition-all",
                        isSelected
                          ? "border-[color:var(--shop-accent)] bg-[color:var(--shop-accent-soft)]/45 shadow-sm"
                          : "border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] hover:border-[color:var(--shop-accent)]/50",
                      )}
                    >
                      <span className="mb-2 rounded-full bg-[color:var(--shop-accent-soft)] px-2.5 py-0.5 font-semibold text-[10.5px] tracking-[0.12em] text-[color:var(--shop-accent)] uppercase">
                        {product.kind === "hard_copy" ? "Physical Book" : "Instant Download"}
                      </span>

                      <div className="flex w-full items-baseline justify-between gap-2">
                        <span className="font-display text-[19px] font-medium text-[color:var(--shop-ink)]">
                          {formatKindLabel(product.kind)}
                        </span>
                        <span className="font-display text-[19px] font-semibold text-[color:var(--shop-accent)]">
                          {formatNgn(product.priceKobo)}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.5] text-[color:var(--shop-muted)]">
                        {product.description}
                      </p>

                      <div className="mt-3.5 flex items-center gap-1.5 text-[12px] font-medium text-[color:var(--shop-ink-soft)]">
                        {product.kind === "hard_copy" ? (
                          <>
                            <BoxIcon size={14} color="var(--shop-accent)" />
                            <span>Delivery: {formatNgn(product.deliveryFeeKobo)}</span>
                          </>
                        ) : (
                          <>
                            <DocumentDownloadIcon size={14} color="var(--shop-accent)" />
                            <span>Instant PDF Delivery</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Format Summary & Order Action Card */}
            <div className="mt-6 w-full rounded-[22px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-[0_14px_40px_rgba(12,23,38,0.05)] sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-[12.5px] tracking-[0.06em] text-[color:var(--shop-muted)] uppercase">
                    Total for {activeProduct?.name}
                  </p>
                  <p className="mt-0.5 font-display text-[28px] leading-[1.15] font-medium text-[color:var(--shop-ink)]">
                    {formatNgn(
                      (activeProduct?.priceKobo ?? 0) +
                        (isHardCopy ? (activeProduct?.deliveryFeeKobo ?? 0) : 0),
                    )}
                  </p>
                  {isHardCopy ? (
                    <p className="mt-1 text-[12.5px] text-[color:var(--shop-muted)]">
                      Includes {formatNgn(activeProduct?.priceKobo ?? 0)} book +{" "}
                      {formatNgn(activeProduct?.deliveryFeeKobo ?? 0)} nationwide delivery
                    </p>
                  ) : (
                    <p className="mt-1 text-[12.5px] font-medium text-emerald-500">
                      No delivery fee · Available for download immediately
                    </p>
                  )}
                </div>

                <div className="mt-2 sm:mt-0">
                  {isHardCopy ? (
                    <CtaButton
                      type="button"
                      onClick={() => setOrderModalOpen(true)}
                      className="h-[54px] w-full px-8 text-[15px] sm:w-auto"
                    >
                      <BuyIcon size={20} color="currentColor" />
                      Place an order
                    </CtaButton>
                  ) : (
                    <CtaLink
                      href={`/download?format=${activeProduct?.slug ?? "e-copy"}`}
                      className="h-[54px] w-full px-8 text-[15px] sm:w-auto"
                    >
                      <DocumentDownloadIcon size={20} color="currentColor" />
                      Pay and Download
                    </CtaLink>
                  )}
                </div>
              </div>
            </div>

            {/* Anchor Links to Sections */}
            <div className="mt-6 flex flex-wrap items-center gap-4 text-[13.5px]">
              <span className="text-[color:var(--shop-muted)]">Jump to:</span>
              <a href="#about-book" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                About this book &darr;
              </a>
              <span className="text-[color:var(--shop-line)]">&bull;</span>
              <a href="#about-author" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                Meet the author &darr;
              </a>
              <span className="text-[color:var(--shop-line)]">&bull;</span>
              <a href="#reader-reviews" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                Reader reviews &darr;
              </a>
              <span className="text-[color:var(--shop-line)]">&bull;</span>
              <a href="#details-faqs" className="font-semibold text-[color:var(--shop-accent)] hover:underline">
                FAQs &darr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: READ MORE ABOUT THE BOOK */}
      <section id="about-book" className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] py-16 desk:py-24">
        <div className="mx-auto w-full max-w-[1280px] px-5">
          <div className="flex flex-col items-start gap-2">
            <span className="font-semibold text-[11px] tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              01 / Book Overview
            </span>
            <h2 className="font-display text-[32px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[42px]">
              About &ldquo;{bookTitle}&rdquo;
            </h2>
            <p className="max-w-[720px] text-[16px] text-[color:var(--shop-muted)]">
              {activeProduct?.description || "A transformative reading journey crafted with care, vulnerability, and heart."}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-5 text-[16px] leading-[1.8] text-[color:var(--shop-ink-soft)] lg:col-span-7">
              {aboutText.map((para, idx) => (
                <p key={idx} className="mb-0">
                  {para}
                </p>
              ))}

              <div className="mt-4 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-6">
                <h3 className="font-display text-[20px] font-medium text-[color:var(--shop-ink)]">
                  Why read this book?
                </h3>
                <ul className="mt-3 space-y-2.5 text-[15px] text-[color:var(--shop-ink-soft)]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[color:var(--shop-accent)] text-[10px] text-[color:var(--shop-accent-contrast)]">
                      ✓
                    </span>
                    <span>Written with authenticity, emotional depth, and practical clarity.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[color:var(--shop-accent)] text-[10px] text-[color:var(--shop-accent-contrast)]">
                      ✓
                    </span>
                    <span>Provides honest encouragement for personal growth, resilience, and faith.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[color:var(--shop-accent)] text-[10px] text-[color:var(--shop-accent-contrast)]">
                      ✓
                    </span>
                    <span>Available in verified print copies nationwide and instant digital downloads worldwide.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-5">
              <div className="rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-6">
                <h3 className="mb-4 font-display text-[20px] font-medium text-[color:var(--shop-ink)]">
                  Book Details &amp; Specifications
                </h3>
                <div className="divide-y divide-[color:var(--shop-line)]">
                  {dynamicSpecs.map((spec) => (
                    <div key={spec.label} className="flex items-center justify-between py-3 text-[14px]">
                      <span className="text-[color:var(--shop-muted)]">{spec.label}</span>
                      <span className="text-right font-semibold text-[color:var(--shop-ink)]">{spec.value}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t border-[color:var(--shop-line)] pt-4">
                  <p className="text-[13px] leading-[1.55] text-[color:var(--shop-muted)]">
                    Available for immediate delivery across Nigeria in physical hardcover format, or instant PDF download worldwide.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Chapters & Themes Breakdown */}
          <div className="mt-16">
            <h3 className="font-display text-[26px] text-[color:var(--shop-ink)]">
              What You Will Discover Inside
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeHighlights.map((chap) => (
                <div
                  key={chap.number}
                  className="flex flex-col rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-5 transition-colors hover:border-[color:var(--shop-accent)]/50"
                >
                  <span className="font-display text-[22px] italic text-[color:var(--shop-accent)]">
                    {chap.number}
                  </span>
                  <h4 className="mt-2 font-display text-[19px] font-medium text-[color:var(--shop-ink)]">
                    {chap.title}
                  </h4>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[color:var(--shop-ink-soft)]">
                    {chap.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: READ MORE ABOUT THE AUTHOR */}
      <section
        id="about-author"
        className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] py-16 desk:py-24"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5">
          <div className="flex flex-col-reverse items-center gap-10 lg:flex-row lg:items-start lg:gap-16">
            <div className="flex flex-1 flex-col items-start">
              <span className="rounded-full bg-[color:var(--shop-accent-soft)] px-3.5 py-1 font-semibold text-[11px] tracking-[0.18em] text-[color:var(--shop-accent)] uppercase">
                02 / Meet The Author
              </span>
              <h2 className="mt-3 font-display text-[36px] leading-[1.1] text-[color:var(--shop-ink)] sm:text-[44px]">
                {authorName}
              </h2>
              <p className="mt-1 font-medium text-[15px] text-[color:var(--shop-accent)]">
                Author of {bookTitle}
              </p>

              <div className="mt-6 space-y-4 text-[16px] leading-[1.8] text-[color:var(--shop-ink-soft)]">
                {authorBioParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-8 w-full rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6">
                <p className="font-display text-[17px] leading-[1.55] italic text-[color:var(--shop-ink)]">
                  &ldquo;{activeProduct?.description || "Every chapter is an invitation to explore deeper truth and discover the peace of genuine purpose."}&rdquo;
                </p>
                <p className="mt-3 font-semibold text-[13px] tracking-[0.08em] text-[color:var(--shop-accent)] uppercase">
                  — {authorName}
                </p>
              </div>
            </div>

            <div className="flex w-full max-w-[360px] shrink-0 flex-col items-center lg:items-end">
              <div className="relative h-[420px] w-full overflow-hidden rounded-[28px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-3 shadow-[0_24px_60px_rgba(12,23,38,0.12)]">
                <div className="relative h-full w-full overflow-hidden rounded-[20px]">
                  {authorPhoto.startsWith("http") ? (
                    <img src={authorPhoto} alt={authorName} className="h-full w-full object-cover" />
                  ) : (
                    <Image
                      src={authorPhoto}
                      alt={authorName}
                      fill
                      sizes="(max-width: 768px) 100vw, 360px"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-center">
                    <p className="font-display text-[22px] text-white">{authorName}</p>
                    <p className="text-[12.5px] text-white/80">Author of {bookTitle}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: READER REVIEWS */}
      <section
        id="reader-reviews"
        className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] py-16 desk:py-24"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <span className="font-semibold text-[11px] tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
                03 / Reader Feedback
              </span>
              <h2 className="mt-2 font-display text-[32px] text-[color:var(--shop-ink)] sm:text-[40px]">
                Reviews for &ldquo;{bookTitle}&rdquo;
              </h2>
              <p className="mt-1 text-[15px] text-[color:var(--shop-muted)]">
                {bookReviews.length > 0
                  ? `${bookReviews.length} ${bookReviews.length === 1 ? "reader has" : "readers have"} shared their experience with this book.`
                  : `Be among the first to review ${bookTitle}.`}
              </p>
            </div>

            <CtaButton variant="outline" onClick={() => setWritingReview(true)}>
              Write a review
            </CtaButton>
          </div>

          {bookReviews.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {bookReviews.map((rev, index) => (
                <div
                  key={rev.id || `${rev.authorName}-${index}`}
                  className="flex flex-col justify-between rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-6 shadow-xs transition-all hover:border-[color:var(--shop-accent)]/40"
                >
                  <div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarFilledIcon
                          key={i}
                          size={15}
                          color={i < rev.rating ? "#f4c542" : "var(--shop-line)"}
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-[15px] leading-[1.68] text-[color:var(--shop-ink-soft)]">
                      &ldquo;{rev.body}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[color:var(--shop-line)] pt-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--shop-accent-soft)] font-bold text-[12px] text-[color:var(--shop-accent)]">
                        {reviewInitials(rev.authorName)}
                      </div>
                      <div>
                        <p className="font-display text-[15px] font-medium text-[color:var(--shop-ink)]">
                          {rev.authorName}
                        </p>
                        <p className="text-[12px] text-[color:var(--shop-muted)]">Verified Reader</p>
                      </div>
                    </div>
                    <span className="text-[12px] text-[color:var(--shop-muted)]">
                      {formatDay(rev.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-10 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-[color:var(--shop-accent-soft)] text-[color:var(--shop-accent)]">
                <StarFilledIcon size={24} color="currentColor" />
              </div>
              <h3 className="mt-4 font-display text-[20px] text-[color:var(--shop-ink)]">
                No reviews for &ldquo;{bookTitle}&rdquo; yet
              </h3>
              <p className="mt-1 max-w-[440px] text-[14px] text-[color:var(--shop-muted)]">
                Have you read this book? Help fellow readers by sharing your reflections and thoughts.
              </p>
              <CtaButton type="button" onClick={() => setWritingReview(true)} className="mt-5 h-[44px] px-6 text-[14px]">
                Be the first to review
              </CtaButton>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: FAQS */}
      <section
        id="details-faqs"
        className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] py-16 desk:py-24"
      >
        <div className="mx-auto w-full max-w-[920px] px-5">
          <div className="text-center">
            <span className="font-semibold text-[11px] tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              04 / Reader Desk
            </span>
            <h2 className="mt-2 font-display text-[32px] text-[color:var(--shop-ink)] sm:text-[40px]">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-[15px] text-[color:var(--shop-muted)]">
              Everything you need to know about purchasing, delivery, and formats.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3.5">
            {detailFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className={cn(
                    "overflow-hidden rounded-[20px] border transition-colors",
                    isOpen
                      ? "border-[color:var(--shop-accent)] bg-[color:var(--shop-accent-soft)]/50"
                      : "border-[color:var(--shop-line)] bg-[color:var(--shop-bg)]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full cursor-pointer items-center justify-between p-5 text-left font-display text-[18px] font-medium text-[color:var(--shop-ink)]"
                  >
                    <span>{faq.question}</span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink)]">
                      {isOpen ? (
                        <CrossIcon size={13} color="currentColor" />
                      ) : (
                        <PlusIcon size={13} color="currentColor" />
                      )}
                    </span>
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[color:var(--shop-line)] px-5 pt-3.5 pb-5 text-[15px] leading-[1.7] text-[color:var(--shop-ink-soft)]">
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5.5: EXPLORE OTHER BOOKS IN CATALOG */}
      {otherBooks.length > 0 ? (
        <section className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] py-16 desk:py-24">
          <div className="mx-auto w-full max-w-[1280px] px-5">
            <div className="flex flex-col items-start gap-1">
              <span className="font-semibold text-[11px] tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
                More Titles
              </span>
              <h2 className="font-display text-[30px] text-[color:var(--shop-ink)] sm:text-[36px]">
                Explore Other Books
              </h2>
              <p className="text-[15px] text-[color:var(--shop-muted)]">
                Discover more inspiring titles in our collection.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otherBooks.map((other) => {
                const otherCleanTitle = other.name;
                const otherAuthor =
                  other.authorName ||
                  (other.familySlug === "sacred-but-fully-known" ? "Funke Allen" : "Bookstore Author");
                const otherCover = other.designCoverUrl || other.frontCoverUrl;
                const otherSlug = other.familySlug;
                const prices = other.formats.map((format) => format.priceKobo);
                const samePrice = prices.every((price) => price === other.fromPriceKobo);
                return (
                  <div
                    key={other.familySlug}
                    className="flex flex-col justify-between rounded-[24px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-xs transition-all hover:border-[color:var(--shop-accent)]/50"
                  >
                    <div className="flex gap-4">
                      <Link
                        href={`/book-details?slug=${otherSlug}`}
                        onClick={() => {
                          setActiveSlug(other.formats[0]?.slug ?? otherSlug);
                          setCoverView("front");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="group relative h-[116px] w-[84px] shrink-0 cursor-pointer overflow-hidden rounded-[10px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] p-1.5"
                      >
                        <BookCover
                          src={otherCover}
                          width={76}
                          height={106}
                          alt={otherCleanTitle}
                          className="h-full w-full object-contain transition-transform group-hover:scale-105"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-col">
                        <span className="text-[11px] font-semibold tracking-[0.12em] text-[color:var(--shop-accent)] uppercase">
                          {other.formats.map((format) => formatKindLabel(format.kind)).join(" · ")}
                        </span>
                        <Link
                          href={`/book-details?slug=${otherSlug}`}
                          onClick={() => {
                            setActiveSlug(other.formats[0]?.slug ?? otherSlug);
                            setCoverView("front");
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="mt-1 line-clamp-1 font-display text-[19px] font-medium text-[color:var(--shop-ink)] transition-colors hover:text-[color:var(--shop-accent)]"
                        >
                          {otherCleanTitle}
                        </Link>
                        <p className="text-[13px] text-[color:var(--shop-muted)]">By {otherAuthor}</p>
                        <p className="mt-2 font-display text-[16px] font-semibold text-[color:var(--shop-ink)]">
                          {samePrice ? formatNgn(other.fromPriceKobo) : `From ${formatNgn(other.fromPriceKobo)}`}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 border-t border-[color:var(--shop-line)] pt-3">
                      <Link
                        href={`/book-details?slug=${otherSlug}`}
                        onClick={() => {
                          setActiveSlug(other.formats[0]?.slug ?? otherSlug);
                          setCoverView("front");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1.5 font-semibold text-[13px] text-[color:var(--shop-accent)] hover:underline"
                      >
                        View details &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 6: READY TO ORDER FINAL BANNER */}
      <section className="w-full border-t border-[color:var(--shop-line)] bg-[color:var(--shop-bg-deep)] py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-between gap-6 px-5 text-center sm:flex-row sm:text-left">
          <div>
            <span className="font-semibold text-[11px] tracking-[0.2em] text-[color:var(--shop-accent)] uppercase">
              Ready to Read?
            </span>
            <h3 className="mt-1 font-display text-[28px] text-[color:var(--shop-ink)] sm:text-[36px]">
              Order {bookTitle} Today
            </h3>
            <p className="mt-1 max-w-[520px] text-[15px] text-[color:var(--shop-ink-soft)]">
              Available in premium hardcover with doorstep delivery across Nigeria, or instant digital PDF download.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isHardCopy ? (
              <CtaButton
                type="button"
                onClick={() => setOrderModalOpen(true)}
                className="h-[52px] px-7 text-[15px]"
              >
                <BuyIcon size={20} color="currentColor" />
                Place Order for {activeProduct?.name}
              </CtaButton>
            ) : (
              <CtaLink
                href={`/download?format=${activeProduct?.slug ?? "e-copy"}`}
                className="h-[52px] px-7 text-[15px]"
              >
                <DocumentDownloadIcon size={20} color="currentColor" />
                Download {activeProduct?.name}
              </CtaLink>
            )}
          </div>
        </div>
      </section>

      <Footer />

      {orderModalOpen ? (
        <PlaceOrderModal
          format={activeSlug}
          previous={previous}
          startEditing={startEditing}
          orderId={orderId}
          onDismiss={() => setOrderModalOpen(false)}
        />
      ) : null}

      {writingReview ? (
        <WriteReviewDialog
          book={{ id: activeProduct?.id, slug: activeProduct?.slug, title: bookTitle }}
          onClose={() => setWritingReview(false)}
        />
      ) : null}
    </div>
  );
}
