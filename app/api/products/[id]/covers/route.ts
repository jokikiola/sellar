import { isUuid, requireAdmin } from "@/lib/api/admin";
import { coverPublicUrl, extractAuthorMeta, injectAuthorMeta } from "@/lib/products";
import { createAdminClient } from "@/lib/supabase/admin";

const bucket = "covers";
const maxBytes = 8 * 1024 * 1024;
const slots = ["front", "back", "design", "author"] as const;

type CoverSlot = (typeof slots)[number];

const columns: Record<CoverSlot, "front_cover_path" | "back_cover_path" | "design_cover_path" | "author_photo_path"> = {
  front: "front_cover_path",
  back: "back_cover_path",
  design: "design_cover_path",
  author: "author_photo_path",
};

function imageType(bytes: Buffer) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ext: "png", contentType: "image/png" };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", contentType: "image/webp" };
  }
  return null;
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (!isUuid(id)) return Response.json({ error: "Product not found." }, { status: 404 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Send the cover images as form data." }, { status: 400 });
  }

  const admin = createAdminClient();
  let productResult = await admin
    .from("products")
    .select("id, family_slug, front_cover_path, back_cover_path, design_cover_path, author_photo_path, about")
    .eq("id", id)
    .maybeSingle();

  if (productResult.error && productResult.error.message?.includes("column")) {
    productResult = await admin
      .from("products")
      .select("id, front_cover_path, back_cover_path, design_cover_path, about")
      .eq("id", id)
      .maybeSingle();
  }

  const product = productResult.data;
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });

  const updates: Partial<Record<(typeof columns)[CoverSlot], string>> = {};
  const replaced: string[] = [];

  for (const slot of slots) {
    const file = form.get(slot);
    if (!(file instanceof File) || file.size === 0) continue;
    if (file.size > maxBytes) {
      return Response.json({ error: "Each cover image must be under 8 MB." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = imageType(bytes);
    if (!detected) {
      return Response.json({ error: "Cover images must be PNG, JPG, or WebP." }, { status: 400 });
    }

    const path = `${id}/${slot}.${detected.ext}`;
    const { error: uploadError } = await admin.storage.from(bucket).upload(path, bytes, {
      contentType: detected.contentType,
      upsert: true,
    });
    if (uploadError) {
      return Response.json({ error: "The cover image could not be stored." }, { status: 500 });
    }

    const previous = (product as any)[columns[slot]];
    if (typeof previous === "string" && previous.length > 0 && previous !== path) replaced.push(previous);
    updates[columns[slot]] = path;
  }

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: "Choose a front, back, design cover, or author photo to upload." }, { status: 400 });
  }

  const familySlug = typeof (product as { family_slug?: string }).family_slug === "string"
    ? (product as { family_slug: string }).family_slug
    : "";
  let { error: updateError } = familySlug
    ? await admin.from("products").update(updates).eq("family_slug", familySlug)
    : await admin.from("products").update(updates).eq("id", id);
  if (updateError && updateError.message?.includes("column")) {
    // If author_photo_path doesn't exist yet on the remote table, embed the path into about metadata
    const { author_photo_path, ...legacyUpdates } = updates as any;
    const meta = extractAuthorMeta(product.about);
    const updatedAbout = injectAuthorMeta(meta.about, {
      authorName: meta.authorName,
      authorBio: meta.authorBio,
      authorPhotoPath: author_photo_path || meta.authorPhotoPath,
    });
    const fallbackUpdates = { ...legacyUpdates, about: updatedAbout };
    const retry = await admin.from("products").update(fallbackUpdates).eq("id", id);
    updateError = retry.error;
  }

  if (updateError) {
    return Response.json({ error: "The images were stored, but the book could not be updated." }, { status: 500 });
  }

  if (replaced.length > 0) await admin.storage.from(bucket).remove(replaced);

  return Response.json(
    {
      frontCoverUrl: coverPublicUrl(updates.front_cover_path ?? product.front_cover_path),
      backCoverUrl: coverPublicUrl(updates.back_cover_path ?? product.back_cover_path),
      designCoverUrl: coverPublicUrl(updates.design_cover_path ?? product.design_cover_path),
      authorPhotoUrl: coverPublicUrl(updates.author_photo_path ?? (product as any).author_photo_path),
    },
    { status: 201 },
  );
}
