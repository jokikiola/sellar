import { requireAdmin } from "@/lib/api/admin";
import { deleteBookFamily } from "@/lib/admin/book-family";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(_request: Request, context: { params: Promise<{ familySlug: string }> }) {
  const denied = await requireAdmin(_request);
  if (denied) return denied;

  const { familySlug } = await context.params;
  const slug = decodeURIComponent(familySlug ?? "").trim();
  if (!slug) return Response.json({ error: "Book not found." }, { status: 404 });

  const result = await deleteBookFamily(createAdminClient(), slug);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json({ deleted: true });
}
