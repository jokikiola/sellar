import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl, hasSupabaseEnv } from "@/lib/supabase/env";
import {
  defaultBookProducts,
  mapProduct,
  productLegacySelect,
  productSelect,
  type BookProduct,
} from "@/lib/products";
import type { ProductKind } from "@/lib/orders";

function sortProducts(products: BookProduct[]) {
  return [...products].sort((left, right) => {
    const kindOrder = Number(left.kind === "e_copy") - Number(right.kind === "e_copy");
    if (kindOrder !== 0) return kindOrder;
    return left.name.localeCompare(right.name);
  });
}

export async function listBookProducts(): Promise<BookProduct[]> {
  if (!hasSupabaseEnv()) return defaultBookProducts;

  const supabase = createClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let data: any[] | null = null;
  let error: any = null;

  const result = await supabase.from("products").select(productSelect);
  data = result.data;
  error = result.error;

  if (error && error.message?.includes("column")) {
    const fallback = await supabase.from("products").select(productLegacySelect);
    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data?.length) return defaultBookProducts;

  return sortProducts(
    data.map((row) =>
      mapProduct({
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
      }),
    ),
  );
}
