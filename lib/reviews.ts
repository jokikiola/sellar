import type { BookProduct } from "@/lib/products";
import { normalizeBookSlug, normalizeBookTitle } from "@/lib/products";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type BookReview = {
  id: string | null;
  authorName: string;
  rating: number;
  body: string;
  createdAt: string;
  status: ReviewStatus;
  rejectionReason: string | null;
  productId: string | null;
  bookSlug: string | null;
  bookTitle: string | null;
};

export const reviewSelect =
  "id, author_name, rating, body, created_at, status, rejection_reason, product_id, book_slug, book_title";

export const reviewLegacySelect =
  "id, author_name, rating, body, created_at, status, rejection_reason";

const defaultBody = [
  "I actually liked reading this book. I thought it was really nice.",
  "I liked that the two main characters were clear with each other when they decided to be clear, and I liked how their relationship unfolded. It was slow, gentle, thoughtful.",
].join("\n\n");

export const defaultReviews: BookReview[] = ["#6155f5", "#cb30e0", "#0088ff"].map(() => ({
  id: null,
  authorName: "Haddy Alex",
  rating: 5,
  body: defaultBody,
  createdAt: "2026-10-02T12:00:00.000Z",
  status: "approved",
  rejectionReason: null,
  productId: null,
  bookSlug: "hard-copy",
  bookTitle: "Sacred But Fully Known",
}));

const BOOK_META_REGEX = /<!--book:(\{.*?\})-->/;

export function extractBookMeta(rawBody: string | null | undefined): {
  body: string;
  productId?: string;
  bookSlug?: string;
  bookTitle?: string;
} {
  const text = String(rawBody ?? "");
  const match = text.match(BOOK_META_REGEX);
  if (!match) return { body: text };
  try {
    const meta = JSON.parse(match[1]) as { productId?: string; bookSlug?: string; bookTitle?: string };
    const cleanBody = text.replace(BOOK_META_REGEX, "").trim();
    return {
      body: cleanBody,
      productId: meta.productId,
      bookSlug: meta.bookSlug,
      bookTitle: meta.bookTitle,
    };
  } catch {
    return { body: text };
  }
}

export function injectBookMeta(
  body: string,
  meta: { productId?: string | null; bookSlug?: string | null; bookTitle?: string | null },
): string {
  const cleanBody = body.replace(BOOK_META_REGEX, "").trim();
  const payload: Record<string, string> = {};
  if (meta.productId) payload.productId = meta.productId;
  if (meta.bookSlug) payload.bookSlug = meta.bookSlug;
  if (meta.bookTitle) payload.bookTitle = meta.bookTitle;
  if (Object.keys(payload).length === 0) return cleanBody;
  return `${cleanBody}\n\n<!--book:${JSON.stringify(payload)}-->`.trim();
}

export function reviewInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function averageRating(reviews: BookReview[]) {
  if (reviews.length === 0) return 5.0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export function reviewFromInput(input: {
  authorName?: unknown;
  rating?: unknown;
  body?: unknown;
  productId?: unknown;
  bookSlug?: unknown;
  bookTitle?: unknown;
}) {
  const authorName = String(input.authorName ?? "").trim();
  const rawBody = String(input.body ?? "").trim();
  const rating =
    input.rating === undefined || input.rating === null || input.rating === ""
      ? 5
      : Number(input.rating);
  const productId = input.productId ? String(input.productId).trim() : null;
  const bookSlug = input.bookSlug ? String(input.bookSlug).trim() : null;
  const bookTitle = input.bookTitle ? String(input.bookTitle).trim() : null;

  if (authorName.length < 2 || authorName.length > 80) {
    return { error: "Author name must be between 2 and 80 characters." };
  }
  const cleanBody = rawBody.replace(BOOK_META_REGEX, "").trim();
  if (cleanBody.length < 4 || cleanBody.length > 2000) {
    return { error: "Review must be between 4 and 2000 characters." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Rating must be a whole number from 1 to 5." };
  }

  const bodyWithMeta = injectBookMeta(cleanBody, { productId, bookSlug, bookTitle });

  return {
    review: {
      author_name: authorName,
      rating,
      body: bodyWithMeta,
      product_id: productId,
      book_slug: bookSlug,
      book_title: bookTitle,
    },
    cleanBody,
  };
}

export function mapReview(row: {
  id: string;
  author_name: string;
  rating: number;
  body: string;
  created_at: string;
  status?: string | null;
  rejection_reason?: string | null;
  product_id?: string | null;
  book_slug?: string | null;
  book_title?: string | null;
}): BookReview {
  const status: ReviewStatus =
    row.status === "pending" || row.status === "rejected" ? row.status : "approved";
  const rejectionReason = row.rejection_reason ? String(row.rejection_reason) : null;
  const meta = extractBookMeta(row.body);

  const resolvedProductId = row.product_id || meta.productId || null;
  const resolvedBookSlug = row.book_slug || meta.bookSlug || null;
  const resolvedBookTitle = row.book_title || meta.bookTitle || null;

  return {
    id: row.id,
    authorName: row.author_name,
    rating: row.rating,
    body: meta.body,
    createdAt: row.created_at,
    status,
    rejectionReason,
    productId: resolvedProductId,
    bookSlug: resolvedBookSlug,
    bookTitle: resolvedBookTitle,
  };
}

export function isReviewForBook(review: BookReview, product: BookProduct | null | undefined): boolean {
  if (!review || !product) return false;

  // 1. Direct product ID match
  if (review.productId && product.id && review.productId === product.id) {
    return true;
  }

  // 2. Direct slug, family slug, or normalized slug match
  if (review.bookSlug) {
    if (review.bookSlug === product.slug || review.bookSlug === product.familySlug) return true;
    const normReviewSlug = normalizeBookSlug(review.bookSlug);
    const normProductSlug = normalizeBookSlug(product.slug);
    if (normReviewSlug && product.familySlug && normReviewSlug === product.familySlug) {
      return true;
    }
    if (normReviewSlug && normProductSlug && normReviewSlug === normProductSlug) {
      return true;
    }
  }

  // 3. Normalized title match
  if (review.bookTitle) {
    const cleanReviewTitle = normalizeBookTitle(review.bookTitle);
    const cleanProductTitle = normalizeBookTitle(product.name);
    if (cleanReviewTitle && cleanProductTitle && cleanReviewTitle === cleanProductTitle) {
      return true;
    }
  }

  // 4. Fallback for default book
  const isDefaultBook =
    product.slug === "hard-copy" ||
    product.slug === "e-copy" ||
    product.name.toLowerCase().includes("sacred");
  if (!review.productId && !review.bookSlug && !review.bookTitle) {
    return isDefaultBook;
  }

  return false;
}
