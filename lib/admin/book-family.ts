import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductKind } from "@/lib/orders";
import {
  formatProductSlug,
  mapProduct,
  normalizeProductKind,
  productFromInput,
  productLegacySelect,
  productSelect,
  slugifyProduct,
  type BookProduct,
} from "@/lib/products";

type FormatInput = {
  id?: unknown;
  kind?: unknown;
  priceKobo?: unknown;
  priceNaira?: unknown;
  deliveryFeeKobo?: unknown;
  deliveryFeeNaira?: unknown;
  slug?: unknown;
};

function mapped(row: Record<string, unknown>): BookProduct {
  return mapProduct({
    id: String(row.id),
    slug: String(row.slug),
    family_slug: row.family_slug ? String(row.family_slug) : null,
    name: String(row.name),
    description: row.description ? String(row.description) : "",
    price_kobo: Number(row.price_kobo),
    delivery_fee_kobo: Number(row.delivery_fee_kobo),
    kind: row.kind as ProductKind,
    front_cover_path: row.front_cover_path ? String(row.front_cover_path) : null,
    back_cover_path: row.back_cover_path ? String(row.back_cover_path) : null,
    design_cover_path: row.design_cover_path ? String(row.design_cover_path) : null,
    author_photo_path: row.author_photo_path ? String(row.author_photo_path) : null,
    file_path: row.file_path ? String(row.file_path) : null,
    is_display: Boolean(row.is_display),
    about: row.about ? String(row.about) : "",
    author_name: row.author_name ? String(row.author_name) : null,
    author_bio: row.author_bio ? String(row.author_bio) : null,
  });
}

async function availableSlug(admin: SupabaseClient, desired: string, excludeIds: string[]) {
  let slug = desired;
  let n = 2;
  while (n < 50) {
    const { data } = await admin.from("products").select("id").eq("slug", slug).maybeSingle();
    if (!data || excludeIds.includes(String(data.id))) return slug;
    slug = `${desired}-${n}`;
    n += 1;
  }
  return `${desired}-${Date.now()}`;
}

const optionalProductColumns = new Set([
  "family_slug",
  "author_name",
  "author_bio",
  "author_photo_path",
  "front_cover_path",
  "back_cover_path",
  "design_cover_path",
  "file_path",
  "is_display",
  "about",
]);

function missingColumnName(message: string | undefined) {
  if (!message) return null;
  const schemaCache = message.match(/Could not find the '([a-z_][a-z0-9_]*)' column/i);
  const absent = message.match(/column (?:[a-z0-9_]+\.)?([a-z_][a-z0-9_]*) does not exist/i);
  const column = schemaCache?.[1] ?? absent?.[1] ?? null;
  if (!column || !optionalProductColumns.has(column)) return null;
  return column;
}

function withoutColumn(select: string, column: string) {
  return select
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name && name !== column)
    .join(", ");
}

// Author columns are newer than family_slug. Drop only the missing column so a
// required family_slug is still written when author_name or author_bio is absent.
async function writeProductRow(
  admin: SupabaseClient,
  payload: Record<string, unknown>,
  existingId?: string,
): Promise<{ data: Record<string, unknown> } | { error: true }> {
  let body: Record<string, unknown> = { ...payload };
  let select = productSelect;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const query = existingId
      ? admin.from("products").update(body).eq("id", existingId)
      : admin.from("products").insert(body);
    const result = await query.select(select).maybeSingle();
    if (!result.error && result.data) return { data: result.data as unknown as Record<string, unknown> };

    const missing = missingColumnName(result.error?.message);
    if (!missing) return { error: true };

    const nextSelect = withoutColumn(select, missing);
    const inBody = Object.prototype.hasOwnProperty.call(body, missing);
    if (nextSelect === select && !inBody) return { error: true };

    select = nextSelect;
    if (inBody) {
      const nextBody = { ...body };
      delete nextBody[missing];
      body = nextBody;
    }
  }

  return { error: true };
}

export function parseFormatList(body: Record<string, unknown>): FormatInput[] | { error: string } {
  if (Array.isArray(body.formats)) {
    const formats = body.formats as FormatInput[];
    if (formats.length === 0) return { error: "Choose at least one format." };
    return formats;
  }
  if (body.kind) return [{ kind: body.kind, ...body, id: body.id }];
  return { error: "Choose at least one format." };
}

export async function upsertBookFamily(
  admin: SupabaseClient,
  body: Record<string, unknown>,
): Promise<{ products: BookProduct[] } | { error: string; status: number }> {
  const parsedFormats = parseFormatList(body);
  if ("error" in parsedFormats) return { error: parsedFormats.error, status: 400 };

  const kinds: ProductKind[] = [];
  const formatRows: { kind: ProductKind; input: FormatInput }[] = [];
  for (const input of parsedFormats) {
    const kind = normalizeProductKind(input.kind);
    if (!kind) return { error: "kind must be e-book or hard-copy.", status: 400 };
    if (kinds.includes(kind)) return { error: "Each format can only be added once.", status: 400 };
    kinds.push(kind);
    formatRows.push({ kind, input });
  }

  const name = String(body.name ?? "").trim();
  const familySlug =
    slugifyProduct(String(body.familySlug ?? body.slug ?? "")) || slugifyProduct(name);
  if (!familySlug) return { error: "Enter a book title or slug.", status: 400 };

  const excludeIds = formatRows
    .map(({ input }) => (typeof input.id === "string" ? input.id : ""))
    .filter(Boolean);

  let currentFamily = familySlug;
  if (excludeIds.length > 0) {
    const byId = await admin.from("products").select("family_slug").in("id", excludeIds);
    const current = byId.data?.find((row) => row.family_slug);
    if (current?.family_slug) currentFamily = String(current.family_slug);
  }

  if (currentFamily !== familySlug) {
    const { data: clash } = await admin.from("products").select("id").eq("family_slug", familySlug).limit(1);
    if (clash?.length) {
      return { error: "A book with this slug already exists.", status: 409 };
    }
  }

  let existingData: Record<string, unknown>[] = [];
  const existingResult = await admin.from("products").select(productSelect).eq("family_slug", currentFamily);
  if (existingResult.error && existingResult.error.message?.includes("column")) {
    const fallback = await admin.from("products").select(productLegacySelect).eq("family_slug", currentFamily);
    existingData = (fallback.data ?? []) as Record<string, unknown>[];
  } else {
    existingData = (existingResult.data ?? []) as Record<string, unknown>[];
  }
  const existingByKind = new Map<ProductKind, Record<string, unknown>>();
  for (const row of existingData) {
    existingByKind.set(row.kind as ProductKind, row);
  }

  if (excludeIds.length === 0 && existingByKind.size > 0) {
    return { error: "A book with this slug already exists.", status: 409 };
  }

  const saved: BookProduct[] = [];
  const keepIds: string[] = [];

  for (const { kind, input } of formatRows) {
    const existing = input.id
      ? [...existingByKind.values()].find((row) => String(row.id) === String(input.id))
      : existingByKind.get(kind);
    const desiredSlug =
      slugifyProduct(String(input.slug ?? "")) ||
      (existing ? String(existing.slug) : formatProductSlug(familySlug, kind, kinds));
    const slug = await availableSlug(admin, desiredSlug, excludeIds);
    const parsed = productFromInput({
      kind,
      name: body.name,
      description: body.description,
      slug,
      familySlug,
      priceKobo: input.priceKobo ?? body.priceKobo,
      priceNaira: input.priceNaira ?? body.priceNaira,
      deliveryFeeKobo: input.deliveryFeeKobo ?? body.deliveryFeeKobo,
      deliveryFeeNaira: input.deliveryFeeNaira ?? body.deliveryFeeNaira,
      about: body.about,
      authorName: body.authorName,
      authorBio: body.authorBio,
    });
    if ("error" in parsed) return { error: parsed.error ?? "The book could not be saved.", status: 400 };

    const written = await writeProductRow(
      admin,
      parsed.product as Record<string, unknown>,
      existing ? String(existing.id) : undefined,
    );
    if ("error" in written) {
      return {
        error: existing ? "The book could not be updated." : "The book could not be created.",
        status: 500,
      };
    }
    saved.push(mapped(written.data));
    keepIds.push(String(written.data.id));
  }

  const leftover = [...existingByKind.values()].filter((row) => !keepIds.includes(String(row.id)));
  for (const row of leftover) {
    const { count } = await admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("product_id", String(row.id));
    if (count) {
      return {
        error: "A format that already has orders cannot be removed.",
        status: 409,
      };
    }
    const { error } = await admin.from("products").delete().eq("id", String(row.id));
    if (error) return { error: "The unused format could not be removed.", status: 500 };
  }

  const coverSource = [...existingByKind.values()].find(
    (row) => row.front_cover_path || row.back_cover_path || row.design_cover_path || row.author_photo_path,
  );
  if (coverSource && keepIds.length > 1) {
    let coverUpdate: Record<string, unknown> = {
      front_cover_path: coverSource.front_cover_path ?? null,
      back_cover_path: coverSource.back_cover_path ?? null,
      design_cover_path: coverSource.design_cover_path ?? null,
      author_photo_path: coverSource.author_photo_path ?? null,
    };
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const result = await admin.from("products").update(coverUpdate).eq("family_slug", familySlug);
      if (!result.error) break;
      const missing = missingColumnName(result.error.message);
      if (!missing || !Object.prototype.hasOwnProperty.call(coverUpdate, missing)) break;
      const next = { ...coverUpdate };
      delete next[missing];
      coverUpdate = next;
    }
  }

  return { products: saved };
}

export async function deleteBookFamily(admin: SupabaseClient, familySlug: string) {
  const fullSelect = "id, front_cover_path, back_cover_path, design_cover_path, author_photo_path, file_path";
  const full = await admin.from("products").select(fullSelect).eq("family_slug", familySlug);
  const lookup =
    full.error && missingColumnName(full.error.message)
      ? await admin
          .from("products")
          .select("id, front_cover_path, back_cover_path, design_cover_path, file_path")
          .eq("family_slug", familySlug)
      : full;
  const data = (lookup.data ?? null) as Array<Record<string, unknown>> | null;
  const error = lookup.error;
  if (error || !data?.length) return { error: "Book not found.", status: 404 };

  for (const row of data) {
    const { count } = await admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("product_id", String(row.id));
    if (count) {
      return { error: "This book has orders, so it cannot be deleted.", status: 409 };
    }
  }

  const covers = data.flatMap((row) =>
    [row.front_cover_path, row.back_cover_path, row.design_cover_path, row.author_photo_path].filter(
      (path): path is string => typeof path === "string" && path.length > 0,
    ),
  );
  const files = data
    .map((row) => row.file_path)
    .filter((path): path is string => typeof path === "string" && path.length > 0);
  if (covers.length > 0) await admin.storage.from("covers").remove([...new Set(covers)]);
  if (files.length > 0) await admin.storage.from("ebooks").remove([...new Set(files)]);

  const { error: deleteError } = await admin.from("products").delete().eq("family_slug", familySlug);
  if (deleteError) return { error: "The book could not be deleted.", status: 500 };
  return { deleted: true };
}

