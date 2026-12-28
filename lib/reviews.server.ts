import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl, hasSupabaseEnv } from "@/lib/supabase/env";
import { defaultReviews, mapReview, reviewLegacySelect, reviewSelect, type BookReview } from "@/lib/reviews";

export async function listReviews(): Promise<BookReview[]> {
  if (!hasSupabaseEnv()) return defaultReviews;

  const supabase = createClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let { data, error } = await supabase
    .from("reviews")
    .select(reviewSelect)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  let rows: Array<Record<string, unknown>> | null = data as Array<Record<string, unknown>> | null;

  if (error && error.message?.includes("column")) {
    const fallback = await supabase
      .from("reviews")
      .select(reviewLegacySelect)
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    rows = fallback.data as Array<Record<string, unknown>> | null;
    error = fallback.error;
  }

  if (error || !rows) return defaultReviews;
  return rows.map((row) =>
    mapReview({
      id: String(row.id),
      author_name: String(row.author_name),
      rating: Number(row.rating),
      body: String(row.body),
      created_at: String(row.created_at),
      status: String(row.status),
      rejection_reason: row.rejection_reason ? String(row.rejection_reason) : null,
      product_id: row.product_id ? String(row.product_id) : null,
      book_slug: row.book_slug ? String(row.book_slug) : null,
      book_title: row.book_title ? String(row.book_title) : null,
    }),
  );
}
