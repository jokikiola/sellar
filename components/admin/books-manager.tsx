"use client";

import { keepPreviousData, useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAdminRefresh } from "@/components/admin/admin-queries";
import { adminUpload, adminWrite, fieldClass, labelClass } from "@/components/admin/admin-write";
import { InfiniteSentinel } from "@/components/admin/infinite-sentinel";
import { useDebounced } from "@/components/admin/use-debounced";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiJson } from "@/lib/api/browser";
import type { ListPage } from "@/lib/admin/pages";
import { formatNgn } from "@/lib/money";
import { formatKindLabel, type BookProduct, type CatalogBook } from "@/lib/products";

type Draft = {
  familySlug: string;
  name: string;
  description: string;
  about: string;
  authorName: string;
  authorBio: string;
  hardCopy: { enabled: boolean; id: string | null; priceNaira: string; deliveryNaira: string };
  eCopy: { enabled: boolean; id: string | null; priceNaira: string };
};

type CoverFiles = {
  front: File | null;
  back: File | null;
  design: File | null;
  author: File | null;
};

const emptyFiles: CoverFiles = { front: null, back: null, design: null, author: null };

const emptyDraft: Draft = {
  familySlug: "",
  name: "",
  description: "",
  about: "",
  authorName: "",
  authorBio: "",
  hardCopy: { enabled: true, id: null, priceNaira: "", deliveryNaira: "" },
  eCopy: { enabled: true, id: null, priceNaira: "" },
};

function nairaInput(kobo: number) {
  return String(kobo / 100);
}

function formatSummary(book: CatalogBook) {
  return book.formats.map((format) => formatKindLabel(format.kind)).join(", ");
}

export function BooksManager({ firstPage }: { firstPage: ListPage<CatalogBook> }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<"" | "hard_copy" | "e_copy">("");
  const q = useDebounced(search);
  const isDefault = q === "" && kind === "";
  const booksQuery = useInfiniteQuery({
    queryKey: ["admin", "products", q, kind],
    queryFn: ({ pageParam }) => apiJson<ListPage<CatalogBook>>(`/api/admin/books?${booksQueryString(pageParam, q, kind)}`),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextPage ?? undefined,
    initialData: isDefault ? { pages: [firstPage], pageParams: [0] } : undefined,
    placeholderData: keepPreviousData,
  });
  const books = booksQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const total = booksQuery.data?.pages[0]?.total ?? 0;
  const refresh = useAdminRefresh("products");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [files, setFiles] = useState<CoverFiles>(emptyFiles);
  const [ebook, setEbook] = useState<File | null>(null);
  const [error, setError] = useState("");

  function edit(book: CatalogBook) {
    const hard = book.formats.find((format) => format.kind === "hard_copy");
    const digital = book.formats.find((format) => format.kind === "e_copy");
    setError("");
    setFiles(emptyFiles);
    setEbook(null);
    setDraft({
      familySlug: book.familySlug,
      name: book.name,
      description: book.description,
      about: book.about,
      authorName: book.authorName ?? "",
      authorBio: book.authorBio ?? "",
      hardCopy: {
        enabled: Boolean(hard),
        id: hard?.id ?? null,
        priceNaira: hard ? nairaInput(hard.priceKobo) : "",
        deliveryNaira: hard ? nairaInput(hard.deliveryFeeKobo) : "",
      },
      eCopy: {
        enabled: Boolean(digital),
        id: digital?.id ?? null,
        priceNaira: digital ? nairaInput(digital.priceKobo) : "",
      },
    });
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!draft) throw new Error("Nothing to save.");
      if (!draft.hardCopy.enabled && !draft.eCopy.enabled) {
        throw new Error("Choose at least one format.");
      }
      const slug =
        draft.familySlug.trim() ||
        draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
      const formats: Record<string, unknown>[] = [];
      if (draft.hardCopy.enabled) {
        formats.push({
          id: draft.hardCopy.id,
          kind: "hard-copy",
          priceNaira: draft.hardCopy.priceNaira,
          deliveryFeeNaira: draft.hardCopy.deliveryNaira,
        });
      }
      if (draft.eCopy.enabled) {
        formats.push({
          id: draft.eCopy.id,
          kind: "e-book",
          priceNaira: draft.eCopy.priceNaira,
        });
      }
      const saved = (await adminWrite("/api/products", "POST", {
        name: draft.name,
        description: draft.description,
        slug,
        familySlug: slug,
        about: draft.about,
        authorName: draft.authorName,
        authorBio: draft.authorBio,
        formats,
      })) as { products?: BookProduct[]; product?: BookProduct };
      const products = saved.products?.length ? saved.products : saved.product ? [saved.product] : [];
      const coverTarget = products[0]?.id ?? null;
      const ebookTarget = products.find((product) => product.kind === "e_copy")?.id ?? null;
      const chosen = [files.front, files.back, files.design, files.author].some(Boolean);
      if (coverTarget && chosen) {
        const form = new FormData();
        if (files.front) form.set("front", files.front);
        if (files.back) form.set("back", files.back);
        if (files.design) form.set("design", files.design);
        if (files.author) form.set("author", files.author);
        try {
          await adminUpload(`/api/products/${coverTarget}/covers`, form);
        } catch (caught) {
          await refresh();
          throw caught instanceof Error ? caught : new Error("The cover or author images could not be uploaded.");
        }
      }
      if (ebookTarget && ebook) {
        const form = new FormData();
        form.set("file", ebook);
        try {
          await adminUpload(`/api/products/${ebookTarget}/file`, form);
        } catch (caught) {
          await refresh();
          throw caught instanceof Error ? caught : new Error("The e-book file could not be uploaded.");
        }
      }
    },
    onSuccess: async () => {
      setDraft(null);
      setFiles(emptyFiles);
      setEbook(null);
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The book could not be saved.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (book: CatalogBook) => {
      await adminWrite(`/api/products/family/${encodeURIComponent(book.familySlug)}`, "DELETE");
      return book.familySlug;
    },
    onSuccess: async (familySlug) => {
      if (draft?.familySlug === familySlug) setDraft(null);
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The book could not be deleted.");
    },
  });

  const displayMutation = useMutation({
    mutationFn: async (book: CatalogBook) => {
      const id = book.formats.find((format) => format.kind === "hard_copy")?.id ?? book.formats[0]?.id;
      if (!id) throw new Error("This book cannot be displayed.");
      await adminWrite(`/api/products/${id}`, "PATCH", { display: true });
    },
    onSuccess: async () => {
      setError("");
      await refresh();
    },
    onError: (caught) => {
      setError(caught instanceof Error ? caught.message : "The display book could not be updated.");
    },
  });

  const pending = saveMutation.isPending || deleteMutation.isPending || displayMutation.isPending;

  function remove(book: CatalogBook) {
    if (!window.confirm(`Delete ${book.name}? This removes every format of the book.`)) return;
    setError("");
    deleteMutation.mutate(book);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-medium tracking-[-0.02em] text-[color:var(--shop-ink)]">Books</h1>
          <p className="mt-1 text-[14px] text-[color:var(--shop-muted)]">{total} {total === 1 ? "book matches" : "books match"} these filters.</p>
        </div>
        <Button type="button" onClick={() => { setError(""); setFiles(emptyFiles); setEbook(null); setDraft(emptyDraft); }}>
          Add book
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className="h-10 min-w-[220px] flex-1 rounded-[10px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 text-[14px] text-[color:var(--shop-ink)] placeholder:text-[color:var(--shop-muted)]"
          value={search}
          placeholder="Search name, author, or slug"
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select value={kind || "all"} onValueChange={(value) => setKind(value === "hard_copy" || value === "e_copy" ? value : "")}>
          <SelectTrigger className="h-10 w-[160px] rounded-[10px] border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-3 text-[14px] text-[color:var(--shop-ink)]">
            <SelectValue>{(value) => (value === "e_copy" ? "E-copy" : value === "hard_copy" ? "Hard copy" : "All formats")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All formats</SelectItem>
            <SelectItem value="hard_copy">Hard copy</SelectItem>
            <SelectItem value="e_copy">E-copy</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {error ? <p className="text-[14px] text-red-500">{error}</p> : null}
      {draft ? (
        <form
          className="grid gap-4 rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate();
          }}
        >
          <label className={labelClass}>
            Book Title / Name
            <input className={fieldClass} value={draft.name} required onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className={labelClass}>
            Slug
            <input className={fieldClass} value={draft.familySlug} placeholder="Generated from the name if empty" onChange={(event) => setDraft({ ...draft, familySlug: event.target.value })} />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            Short Description
            <textarea className={`${fieldClass} h-20 py-2`} maxLength={500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </label>

          <div className="rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-4 sm:col-span-2">
            <h3 className="mb-3 font-semibold text-[15px] text-[color:var(--shop-ink)]">Author Information</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Author Name
                <input
                  className={fieldClass}
                  value={draft.authorName}
                  placeholder="e.g. Funke Allen"
                  onChange={(event) => setDraft({ ...draft, authorName: event.target.value })}
                />
              </label>
              <CoverField
                label="Author Picture"
                file={files.author}
                current={books.find((book) => book.familySlug === draft.familySlug)?.authorPhotoUrl}
                onChange={(file) => setFiles({ ...files, author: file })}
              />
              <label className={`${labelClass} sm:col-span-2`}>
                Details About the Author
                <span className="font-normal text-[color:var(--shop-muted)]">
                  Biography, background, and personal notes about the author for this book.
                </span>
                <textarea
                  className={`${fieldClass} h-28 py-2`}
                  maxLength={4000}
                  value={draft.authorBio}
                  placeholder="Details and biography about the author..."
                  onChange={(event) => setDraft({ ...draft, authorBio: event.target.value })}
                />
              </label>
            </div>
          </div>

          <label className={`${labelClass} sm:col-span-2`}>
            About This Book
            <span className="font-normal text-[color:var(--shop-muted)]">Full detailed book description and overview. Separate paragraphs with a blank line.</span>
            <textarea className={`${fieldClass} h-32 py-2`} maxLength={4000} value={draft.about} onChange={(event) => setDraft({ ...draft, about: event.target.value })} />
          </label>

          <div className="rounded-[16px] border border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] p-4 sm:col-span-2">
            <h3 className="mb-1 font-semibold text-[15px] text-[color:var(--shop-ink)]">Formats</h3>
            <p className="mb-3 text-[13px] text-[color:var(--shop-muted)]">Create both formats on this one book. Buyers pick hard copy or e-copy on the details page.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[12px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4">
                <label className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--shop-ink)]">
                  <input
                    type="checkbox"
                    checked={draft.hardCopy.enabled}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        hardCopy: { ...draft.hardCopy, enabled: event.target.checked },
                      })
                    }
                  />
                  Hard copy
                </label>
                {draft.hardCopy.enabled ? (
                  <div className="mt-3 grid gap-3">
                    <label className={labelClass}>
                      Price (NGN)
                      <input
                        className={fieldClass}
                        inputMode="decimal"
                        required
                        value={draft.hardCopy.priceNaira}
                        onChange={(event) =>
                          setDraft({ ...draft, hardCopy: { ...draft.hardCopy, priceNaira: event.target.value } })
                        }
                      />
                    </label>
                    <label className={labelClass}>
                      Delivery fee (NGN)
                      <input
                        className={fieldClass}
                        inputMode="decimal"
                        required
                        value={draft.hardCopy.deliveryNaira}
                        onChange={(event) =>
                          setDraft({ ...draft, hardCopy: { ...draft.hardCopy, deliveryNaira: event.target.value } })
                        }
                      />
                    </label>
                  </div>
                ) : null}
              </div>
              <div className="rounded-[12px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] p-4">
                <label className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--shop-ink)]">
                  <input
                    type="checkbox"
                    checked={draft.eCopy.enabled}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        eCopy: { ...draft.eCopy, enabled: event.target.checked },
                      })
                    }
                  />
                  E-copy
                </label>
                {draft.eCopy.enabled ? (
                  <div className="mt-3 grid gap-3">
                    <label className={labelClass}>
                      Price (NGN)
                      <input
                        className={fieldClass}
                        inputMode="decimal"
                        required
                        value={draft.eCopy.priceNaira}
                        onChange={(event) =>
                          setDraft({ ...draft, eCopy: { ...draft.eCopy, priceNaira: event.target.value } })
                        }
                      />
                    </label>
                    <label className={labelClass}>
                      E-book PDF
                      <span className="font-normal text-[color:var(--shop-muted)]">
                        {books.find((book) => book.familySlug === draft.familySlug)?.hasEbook
                          ? "A PDF is already stored. Choose a file to replace it."
                          : "Upload the PDF that buyers download after payment."}
                      </span>
                      <input
                        className="text-[13px] file:mr-2 file:rounded-md file:border-0 file:bg-[color:var(--shop-accent-soft)] file:px-2 file:py-1 file:text-[13px] file:font-medium file:text-[color:var(--shop-accent)]"
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(event) => setEbook(event.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
            <CoverField
              label="Front cover"
              file={files.front}
              current={books.find((book) => book.familySlug === draft.familySlug)?.frontCoverUrl}
              onChange={(file) => setFiles({ ...files, front: file })}
            />
            <CoverField
              label="Back cover"
              file={files.back}
              current={books.find((book) => book.familySlug === draft.familySlug)?.backCoverUrl}
              onChange={(file) => setFiles({ ...files, back: file })}
            />
            <CoverField
              label="Design cover"
              file={files.design}
              current={books.find((book) => book.familySlug === draft.familySlug)?.designCoverUrl}
              onChange={(file) => setFiles({ ...files, design: file })}
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2">
            <Button type="submit" disabled={pending}>{draft.hardCopy.id || draft.eCopy.id ? "Save changes" : "Create book"}</Button>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
          </div>
        </form>
      ) : null}
      <div className="overflow-x-auto rounded-[20px] border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)]">
        <table className="w-full min-w-[800px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[color:var(--shop-line)] text-[12px] tracking-[0.04em] text-[color:var(--shop-muted)] uppercase">
              {["Name", "Author", "Formats", "Display", "Covers", "File", "Slug", "From", ""].map((column) => (
                <th key={column || "actions"} className="px-4 py-3 font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-[color:var(--shop-muted)]" colSpan={9}>No books match these filters.</td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.familySlug} className="border-b border-[color:var(--shop-line)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[color:var(--shop-ink)]">{book.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {book.authorPhotoUrl ? (
                        <img src={book.authorPhotoUrl} alt="" className="size-6 rounded-full object-cover" />
                      ) : (
                        <span className="flex size-6 items-center justify-center rounded-full bg-[color:var(--shop-surface-muted)] text-[10px] font-bold text-[color:var(--shop-muted)]">
                          {(book.authorName?.[0] ?? "A").toUpperCase()}
                        </span>
                      )}
                      <span className="text-[13px] text-[color:var(--shop-ink-soft)]">{book.authorName || "—"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[color:var(--shop-ink-soft)]">{formatSummary(book)}</td>
                  <td className="px-4 py-3">
                    {book.isDisplay ? (
                      <span className="font-semibold text-[color:var(--shop-accent)]">On display</span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending || book.formats.every((format) => !format.id)}
                        onClick={() => displayMutation.mutate(book)}
                      >
                        Set as display
                      </Button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <CoverThumb url={book.frontCoverUrl} label="Front cover" />
                      <CoverThumb url={book.backCoverUrl} label="Back cover" />
                      <CoverThumb url={book.designCoverUrl} label="Design cover" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[color:var(--shop-ink-soft)]">{book.hasEbook ? "Stored" : "—"}</td>
                  <td className="px-4 py-3 text-[color:var(--shop-muted)]">{book.familySlug}</td>
                  <td className="px-4 py-3 font-medium text-[color:var(--shop-ink)]">{formatNgn(book.fromPriceKobo)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => edit(book)}>Edit</Button>
                      <Button type="button" variant="destructive" size="sm" onClick={() => void remove(book)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <InfiniteSentinel enabled={Boolean(booksQuery.hasNextPage) && !booksQuery.isFetchingNextPage} onVisible={() => void booksQuery.fetchNextPage()} />
      {booksQuery.isFetchingNextPage ? <p className="text-center text-[13px] text-[color:var(--shop-muted)]">Loading more books…</p> : null}
    </div>
  );
}

function booksQueryString(page: number, q: string, kind: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (q) params.set("q", q);
  if (kind) params.set("kind", kind);
  return params.toString();
}

function CoverField({
  label,
  file,
  current,
  onChange,
}: {
  label: string;
  file: File | null;
  current?: string | null;
  onChange: (file: File | null) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shown = preview || current;

  return (
    <label className={labelClass}>
      {label}
      {shown ? (
        <img src={shown} alt="" className="h-24 w-full rounded-lg bg-[color:var(--shop-bg)] object-contain" />
      ) : null}
      <input
        className="text-[13px] file:mr-2 file:rounded-md file:border-0 file:bg-[color:var(--shop-accent-soft)] file:px-2 file:py-1 file:text-[13px] file:font-medium file:text-[color:var(--shop-accent)]"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </label>
  );
}

function CoverThumb({ url, label }: { url: string | null; label: string }) {
  if (!url) return <span className="inline-block size-10 rounded bg-[color:var(--shop-surface-muted)]" title={`${label} missing`} />;
  return <img src={url} alt={label} title={label} className="size-10 rounded bg-[color:var(--shop-bg)] object-contain" />;
}
