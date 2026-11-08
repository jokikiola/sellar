import { readJson, requireAdmin } from "@/lib/api/admin";
import { defaultReviews, mapReview, reviewFromInput, reviewLegacySelect, reviewSelect } from "@/lib/reviews";
import { createAdminClient } from "@/lib/supabase/admin";

function mapped(row: Record<string, unknown>) {
  return mapReview({
    id: String(row.id),
    author_name: String(row.author_name),
    rating: Number(row.rating),
    body: String(row.body),
    created_at: String(row.created_at),
    status: row.status ? String(row.status) : "approved",
    rejection_reason: row.rejection_reason ? String(row.rejection_reason) : null,
    product_id: row.product_id ? String(row.product_id) : null,
    book_slug: row.book_slug ? String(row.book_slug) : null,
    book_title: row.book_title ? String(row.book_title) : null,
  });
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const admin = createAdminClient();
  let { data, error } = await admin
    .from("reviews")
    .select(reviewSelect)
    .order("created_at", { ascending: false });

  let rows: Array<Record<string, unknown>> | null = data as Array<Record<string, unknown>> | null;

  if (error && error.message?.includes("column")) {
    const fallback = await admin
      .from("reviews")
      .select(reviewLegacySelect)
      .order("created_at", { ascending: false });
    rows = fallback.data as Array<Record<string, unknown>> | null;
    error = fallback.error;
  }

  if (error || !rows) return Response.json({ error: "Reviews could not be loaded." }, { status: 500 });
  return Response.json({ reviews: rows.map((row) => mapped(row)) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const parsedBody = await readJson(request);
  if ("error" in parsedBody) return parsedBody.error;

  const parsed = reviewFromInput(parsedBody.body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  const admin = createAdminClient();
  const insertPayload = { ...parsed.review, status: "approved" };

  let res = await admin
    .from("reviews")
    .insert(insertPayload)
    .select(reviewSelect)
    .single();

  if (res.error && res.error.message?.includes("column")) {
    const { product_id, book_slug, book_title, ...legacyPayload } = insertPayload;
    res = await admin
      .from("reviews")
      .insert(legacyPayload)
      .select(reviewLegacySelect)
      .single();
  }

  if (res.error || !res.data) return Response.json({ error: "The review could not be created." }, { status: 500 });
  return Response.json({ review: mapped(res.data) }, { status: 201 });
}

export function OPTIONS() {
  return Response.json({ defaults: defaultReviews });
}
