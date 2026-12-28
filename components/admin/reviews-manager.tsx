"use client";

import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useAdminProducts, useAdminRefresh, useAdminReviews } from "@/components/admin/admin-queries";
import { adminWrite, fieldClass, labelClass } from "@/components/admin/admin-write";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDay } from "@/lib/money";
import type { BookProduct } from "@/lib/products";
import { defaultBookProducts, groupCatalogBooks, normalizeBookTitle } from "@/lib/products";
import type { BookReview, ReviewStatus } from "@/lib/reviews";

type Draft = {
  id: string | null;
  authorName: string;
  rating: string;
  body: string;
  productId: string | null;
  bookSlug: string | null;
  bookTitle: string | null;
};

const emptyDraft: Draft = {
  id: null,
  authorName: "",
  rating: "5",
  body: "",
  productId: null,
  bookSlug: null,
  bookTitle: null,
};

const statusLabel: Record<ReviewStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function ReviewsManager({
  reviews: initialReviews,
  products: initialProducts = [],
}: {
  reviews: BookReview[];
  products?: BookProduct[];
}) {
  const reviewsQuery = useAdminReviews(initialReviews);
  const reviews = reviewsQuery.data;
  const productsQuery = useAdminProducts(initialProducts);
  const loadedProducts = useMemo(() => {
    if (productsQuery.data && productsQuery.data.length > 0) {
      return productsQuery.data;
    }
    if (initialProducts && initialProducts.length > 0) {
      return initialProducts;
    }
    return defaultBookProducts;
  }, [productsQuery.data, initialProducts]);

  const refresh = useAdminRefresh("reviews");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ReviewStatus>("all");
  const [bookFilter, setBookFilter] = useState<string>("all");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const bookOptions = useMemo(() => {
    const list = groupCatalogBooks(loadedProducts).map((book) => ({
      id: book.formats[0]?.id ?? null,
      slug: book.familySlug,
      title: book.name,
    }));
    if (list.length === 0) {
      list.push({
        id: null,
        slug: "sacred-but-fully-known",
        title: "Sacred But Fully Known",
      });
    }
    return list;
  }, [loadedProducts]);

  const visibleReviews = reviews.filter((review) => {
    if (statusFilter !== "all" && review.status !== statusFilter) return false;
    if (bookFilter !== "all") {
      const targetBook = bookOptions.find((b) => b.slug === bookFilter || b.id === bookFilter);
      const matchSlug = review.bookSlug === bookFilter || review.productId === bookFilter;
      const matchTitle =
        targetBook &&
        review.bookTitle &&
        normalizeBookTitle(review.bookTitle) === normalizeBookTitle(targetBook.title);
      if (!matchSlug && !matchTitle) return false;
    }
    return true;
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!draft) throw new Error("Nothing to save.");
      const body = {
        authorName: draft.authorName,
        rating: Number(draft.rating),
        body: draft.body,
        productId: draft.productId,
        bookSlug: draft.bookSlug,
        bookTitle: draft.bookTitle,
      };
      await adminWrite(
        draft.id ? `/api/reviews/${draft.id}` : "/api/reviews",
        draft.id ? "PATCH" : "POST",
        body,
      );
    },
    onSuccess: async () => {
      setDraft(null);
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The review could not be saved.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (review: BookReview) => {
      if (!review.id) throw new Error("This review cannot be deleted.");
      await adminWrite(`/api/reviews/${review.id}`, "DELETE");
      return review.id;
    },
    onSuccess: async (id) => {
      if (draft?.id === id) setDraft(null);
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The review could not be deleted.");
    },
  });

  const moderateMutation = useMutation({
    mutationFn: async (input: { id: string; status: "approved" | "rejected"; rejectionReason?: string }) => {
      await adminWrite(`/api/reviews/${input.id}`, "PATCH", {
        status: input.status,
        rejectionReason: input.rejectionReason ?? "",
      });
    },
    onSuccess: async () => {
      setMenuId(null);
      setRejectingId(null);
      setRejectReason("");
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The review could not be updated.");
    },
  });

  const pending = saveMutation.isPending || deleteMutation.isPending || moderateMutation.isPending;

  function remove(review: BookReview) {
    if (!review.id) return;
    if (!window.confirm(`Delete the review by ${review.authorName}?`)) return;
    setError("");
    deleteMutation.mutate(review);
  }

  // Derive current book key in draft for shadcn Select
  const draftBookValue = useMemo(() => {
    if (!draft) return "general";
    if (draft.bookSlug) {
      const match = bookOptions.find((b) => b.slug === draft.bookSlug);
      if (match) return match.slug;
    }
    if (draft.productId) {
      const match = bookOptions.find((b) => b.id === draft.productId);
      if (match) return match.slug;
    }
    if (draft.bookTitle) {
      const match = bookOptions.find(
        (b) => normalizeBookTitle(b.title) === normalizeBookTitle(draft.bookTitle!),
      );
      if (match) return match.slug;
    }
    return "general";
  }, [draft, bookOptions]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-medium tracking-[-0.02em] text-[color:var(--shop-ink)]">Reviews</h1>
          <p className="mt-1 text-[14px] text-[color:var(--shop-muted)]">
            {visibleReviews.length} {visibleReviews.length === 1 ? "review matches" : "reviews match"} this filter.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setError("");
            setDraft(emptyDraft);
          }}
        >
          Add review
        </Button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter (shadcn Select) */}
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            if (value === "all" || value === "pending" || value === "approved" || value === "rejected") {
              setStatusFilter(value);
            }
          }}
        >
          <SelectTrigger className="h-10 w-[170px] rounded-[10px] border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 text-[14px] text-[color:var(--shop-ink)]">
            <SelectValue>
              {(value) =>
                value === "pending"
                  ? "Pending"
                  : value === "approved"
                    ? "Approved"
                    : value === "rejected"
                      ? "Rejected"
                      : "All statuses"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="z-[90]">
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>

        {/* Book filter (shadcn Select) */}
        <Select
          value={bookFilter}
          onValueChange={(value) => {
            if (value) setBookFilter(value);
          }}
        >
          <SelectTrigger className="h-10 w-[240px] rounded-[10px] border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 text-[14px] text-[color:var(--shop-ink)]">
            <SelectValue>
              {(value) => {
                if (value === "all") return "All books";
                const found = bookOptions.find((b) => b.slug === value);
                return found ? found.title : value;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="z-[90]">
            <SelectItem value="all">All books</SelectItem>
            {bookOptions.map((opt) => (
              <SelectItem key={opt.slug} value={opt.slug}>
                {opt.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error ? <p className="text-[14px] text-red-500">{error}</p> : null}

      {draft ? (
        <form
          className="grid gap-4 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 shadow-xs"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_1.3fr_120px]">
            {/* Author */}
            <label className={labelClass}>
              Author
              <input
                className={fieldClass}
                placeholder="Reviewer full name"
                value={draft.authorName}
                required
                onChange={(event) => setDraft({ ...draft, authorName: event.target.value })}
              />
            </label>

            {/* Book for Review (shadcn Select) */}
            <div className="flex flex-col gap-1.5">
              <span className={labelClass}>Book for Review</span>
              <Select
                value={draftBookValue}
                onValueChange={(val) => {
                  if (!val || val === "general") {
                    setDraft({
                      ...draft,
                      productId: null,
                      bookSlug: null,
                      bookTitle: null,
                    });
                  } else {
                    const opt = bookOptions.find((b) => b.slug === val);
                    setDraft({
                      ...draft,
                      productId: opt?.id || null,
                      bookSlug: opt?.slug || val,
                      bookTitle: opt?.title || null,
                    });
                  }
                }}
              >
                <SelectTrigger className="h-10 w-full rounded-[10px] border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3 text-[14px] text-[color:var(--shop-ink)]">
                  <SelectValue>
                    {(val) => {
                      if (!val || val === "general") return "General / Default Book";
                      const found = bookOptions.find((b) => b.slug === val);
                      return found ? found.title : (draft.bookTitle || val);
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="z-[90]">
                  <SelectItem value="general">General / Default Book</SelectItem>
                  {bookOptions.map((opt) => (
                    <SelectItem key={opt.slug} value={opt.slug}>
                      {opt.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Rating (shadcn Select) */}
            <div className="flex flex-col gap-1.5">
              <span className={labelClass}>Rating</span>
              <Select
                value={draft.rating}
                onValueChange={(val) => {
                  if (val) setDraft({ ...draft, rating: val });
                }}
              >
                <SelectTrigger className="h-10 w-full rounded-[10px] border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3 text-[14px] text-[color:var(--shop-ink)]">
                  <SelectValue>{(val) => `${val} ★`}</SelectValue>
                </SelectTrigger>
                <SelectContent className="z-[90]">
                  <SelectItem value="5">5 ★ (Excellent)</SelectItem>
                  <SelectItem value="4">4 ★ (Very Good)</SelectItem>
                  <SelectItem value="3">3 ★ (Good)</SelectItem>
                  <SelectItem value="2">2 ★ (Fair)</SelectItem>
                  <SelectItem value="1">1 ★ (Poor)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <label className={labelClass}>
            Review
            <textarea
              className={`${fieldClass} h-28 py-2`}
              placeholder="What did the reader say about this book?"
              value={draft.body}
              required
              onChange={(event) => setDraft({ ...draft, body: event.target.value })}
            />
          </label>

          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              {draft.id ? "Save changes" : "Create review"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]">
        <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[color:var(--shop-line)] text-[12px] tracking-[0.04em] text-[color:var(--shop-muted)] uppercase">
              {["Date", "Author", "Book", "Status", "Rating", "Review", ""].map((column) => (
                <th key={column || "actions"} className="px-4 py-3 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleReviews.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-[color:var(--shop-muted)]" colSpan={7}>
                  {reviews.length === 0 ? "No reviews yet." : "No reviews match this filter."}
                </td>
              </tr>
            ) : (
              visibleReviews.map((review) => (
                <tr key={review.id ?? review.authorName} className="border-b border-[color:var(--shop-line)] last:border-0">
                  <td className="px-4 py-3 align-top text-[color:var(--shop-ink-soft)]">{formatDay(review.createdAt)}</td>
                  <td className="px-4 py-3 align-top font-medium text-[color:var(--shop-ink)]">{review.authorName}</td>
                  <td className="px-4 py-3 align-top">
                    <span className="inline-block rounded-full bg-[color:var(--shop-accent-soft)] px-2.5 py-1 text-[12px] font-semibold text-[color:var(--shop-accent)]">
                      {review.bookTitle || review.bookSlug || "General"}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top text-[color:var(--shop-ink-soft)]">
                    <p>{statusLabel[review.status]}</p>
                    {review.status === "rejected" && review.rejectionReason ? (
                      <p className="mt-1 max-w-[180px] text-[12px] text-[color:var(--shop-muted)]">{review.rejectionReason}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 align-top text-[color:var(--shop-ink-soft)]">{review.rating} / 5</td>
                  <td className="max-w-[340px] px-4 py-3 align-top text-[color:var(--shop-ink-soft)]">{review.body}</td>
                  <td className="px-4 py-3 text-right align-top">
                    {review.id ? (
                      <Popover
                        open={menuId === review.id}
                        onOpenChange={(open) => {
                          setMenuId(open ? review.id : null);
                          if (!open) setRejectingId(null);
                        }}
                      >
                        <PopoverTrigger
                          type="button"
                          className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-3 text-[13px] font-medium text-[color:var(--shop-ink)]"
                        >
                          Actions
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[220px] gap-1 p-1">
                          {rejectingId === review.id ? (
                            <div className="flex flex-col gap-2 p-2">
                              <input
                                className={fieldClass}
                                placeholder="Reason (optional)"
                                value={rejectReason}
                                maxLength={500}
                                onChange={(event) => setRejectReason(event.target.value)}
                              />
                              <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={() => setRejectingId(null)}>
                                  Cancel
                                </Button>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  disabled={pending}
                                  onClick={() =>
                                    moderateMutation.mutate({
                                      id: review.id!,
                                      status: "rejected",
                                      rejectionReason: rejectReason,
                                    })
                                  }
                                >
                                  Reject
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {review.status !== "approved" ? (
                                <button
                                  type="button"
                                  disabled={pending}
                                  className="flex h-9 w-full items-center rounded-md px-3 text-left text-[14px] hover:bg-[color:var(--shop-surface-muted)] disabled:opacity-50"
                                  onClick={() => moderateMutation.mutate({ id: review.id!, status: "approved" })}
                                >
                                  Approve
                                </button>
                              ) : null}
                              {review.status !== "rejected" ? (
                                <button
                                  type="button"
                                  className="flex h-9 w-full items-center rounded-md px-3 text-left text-[14px] hover:bg-[color:var(--shop-surface-muted)]"
                                  onClick={() => {
                                    setRejectingId(review.id);
                                    setRejectReason(review.rejectionReason ?? "");
                                  }}
                                >
                                  Reject
                                </button>
                              ) : null}
                              <button
                                type="button"
                                className="flex h-9 w-full items-center rounded-md px-3 text-left text-[14px] hover:bg-[color:var(--shop-surface-muted)]"
                                onClick={() => {
                                  setMenuId(null);
                                  setError("");
                                  setDraft({
                                    id: review.id,
                                    authorName: review.authorName,
                                    rating: String(review.rating),
                                    body: review.body,
                                    productId: review.productId,
                                    bookSlug: review.bookSlug,
                                    bookTitle: review.bookTitle,
                                  });
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="flex h-9 w-full items-center rounded-md px-3 text-left text-[14px] text-red-500 hover:bg-[color:var(--shop-surface-muted)]"
                                onClick={() => {
                                  setMenuId(null);
                                  remove(review);
                                }}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </PopoverContent>
                      </Popover>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
