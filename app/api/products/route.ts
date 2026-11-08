import { readJson, requireAdmin } from "@/lib/api/admin";
import { upsertBookFamily } from "@/lib/admin/book-family";
import { createAdminClient } from "@/lib/supabase/admin";
import { defaultBookProducts } from "@/lib/products";
import { listBookProducts } from "@/lib/products.server";

export async function GET() {
  const products = await listBookProducts();
  return Response.json({ products });
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const parsedBody = await readJson(request);
  if ("error" in parsedBody) return parsedBody.error;

  const result = await upsertBookFamily(createAdminClient(), parsedBody.body);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  return Response.json(
    {
      product: result.products[0] ?? null,
      products: result.products,
    },
    { status: 201 },
  );
}

export function OPTIONS() {
  return Response.json({
    defaults: defaultBookProducts,
    kinds: ["e-book", "hard-copy"],
  });
}
