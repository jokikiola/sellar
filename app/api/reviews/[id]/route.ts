import { isUuid, readJson, requireAdmin } from "@/lib/api/admin";
import { mapReview, reviewFromInput, reviewLegacySelect, reviewSelect, type ReviewStatus } from "@/lib/reviews";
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

function moderationUpdate(input: Record<string, unknown>) {
  const status = String(input.status ?? "");
  if (status !== "pending" && status !== "approved" && status !== "rejected") {
    return { error: "Status must be pending, approved, or rejected." };
  }
  const reason = String(input.rejectionReason ?? "").trim();
  if (reason.length > 500) return { error: "The reason must be 500 characters or fewer." };
  return {
    update: {
      status: status as ReviewStatus,
      rejection_reason: status === "rejected" && reason ? reason : null,
    },
  };
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (!isUuid(id)) return Response.json({ error: "Review not found." }, { status: 404 });

  const parsedBody = await readJson(request);
  if ("error" in parsedBody) return parsedBody.error;

  const admin = createAdminClient();
  let existingRes = await admin.from("reviews").select(reviewSelect).eq("id", id).maybeSingle();
  if (existingRes.error && existingRes.error.message?.includes("column")) {
    existingRes = await admin.from("reviews").select(reviewLegacySelect).eq("id", id).maybeSingle();
  }
  const existing = existingRes.data;
  if (!existing) return Response.json({ error: "Review not found." }, { status: 404 });

  if (parsedBody.body.status !== undefined) {
    const moderation = moderationUpdate(parsedBody.body);
    if ("error" in moderation) return Response.json({ error: moderation.error }, { status: 400 });
    let res = await admin
      .from("reviews")
      .update(moderation.update)
      .eq("id", id)
      .select(reviewSelect)
      .single();
    if (res.error && res.error.message?.includes("column")) {
      res = await admin
        .from("reviews")
        .update(moderation.update)
        .eq("id", id)
        .select(reviewLegacySelect)
        .single();
    }
    if (res.error || !res.data) return Response.json({ error: "The review could not be updated." }, { status: 500 });
    return Response.json({ review: mapped(res.data) });
  }

  const current = mapped(existing);
  const parsed = reviewFromInput({
    authorName: parsedBody.body.authorName === undefined ? current.authorName : parsedBody.body.authorName,
    body: parsedBody.body.body === undefined ? current.body : parsedBody.body.body,
    rating: parsedBody.body.rating === undefined ? current.rating : parsedBody.body.rating,
    productId: parsedBody.body.productId === undefined ? current.productId : parsedBody.body.productId,
    bookSlug: parsedBody.body.bookSlug === undefined ? current.bookSlug : parsedBody.body.bookSlug,
    bookTitle: parsedBody.body.bookTitle === undefined ? current.bookTitle : parsedBody.body.bookTitle,
  });
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  let res = await admin
    .from("reviews")
    .update(parsed.review)
    .eq("id", id)
    .select(reviewSelect)
    .single();

  if (res.error && res.error.message?.includes("column")) {
    const { product_id, book_slug, book_title, ...legacyPayload } = parsed.review;
    res = await admin
      .from("reviews")
      .update(legacyPayload)
      .eq("id", id)
      .select(reviewLegacySelect)
      .single();
  }

  if (res.error || !res.data) return Response.json({ error: "The review could not be updated." }, { status: 500 });
  return Response.json({ review: mapped(res.data) });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (!isUuid(id)) return Response.json({ error: "Review not found." }, { status: 404 });

  const admin = createAdminClient();
  const { data: existing } = await admin.from("reviews").select("id").eq("id", id).maybeSingle();
  if (!existing) return Response.json({ error: "Review not found." }, { status: 404 });

  const { error } = await admin.from("reviews").delete().eq("id", id);
  if (error) return Response.json({ error: "The review could not be deleted." }, { status: 500 });
  return Response.json({ deleted: true });
}
