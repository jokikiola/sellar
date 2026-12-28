import type { ProductKind } from "@/lib/orders";

export type BookProduct = {
  id: string | null;
  slug: string;
  familySlug: string;
  name: string;
  description: string;
  priceKobo: number;
  deliveryFeeKobo: number;
  kind: ProductKind;
  frontCoverUrl: string | null;
  backCoverUrl: string | null;
  designCoverUrl: string | null;
  authorPhotoUrl: string | null;
  hasEbook: boolean;
  isDisplay: boolean;
  about: string;
  authorName: string;
  authorBio: string;
};

export type CatalogBook = {
  familySlug: string;
  name: string;
  description: string;
  about: string;
  authorName: string;
  authorBio: string;
  frontCoverUrl: string | null;
  backCoverUrl: string | null;
  designCoverUrl: string | null;
  authorPhotoUrl: string | null;
  isDisplay: boolean;
  hasEbook: boolean;
  fromPriceKobo: number;
  formats: BookProduct[];
};

export const productSelect =
  "id, slug, family_slug, name, description, price_kobo, delivery_fee_kobo, kind, front_cover_path, back_cover_path, design_cover_path, author_photo_path, file_path, is_display, about, author_name, author_bio";

export const productLegacySelect =
  "id, slug, name, description, price_kobo, delivery_fee_kobo, kind, front_cover_path, back_cover_path, design_cover_path, file_path, is_display, about";

export function coverPublicUrl(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  if (!base) return null;
  return `${base}/storage/v1/object/public/covers/${path}`;
}

const AUTHOR_META_REGEX = /<!--author:(\{.*?\})-->/;

export function extractAuthorMeta(rawAbout: string | null | undefined): {
  about: string;
  authorName?: string;
  authorBio?: string;
  authorPhotoPath?: string;
} {
  const text = String(rawAbout ?? "");
  const match = text.match(AUTHOR_META_REGEX);
  if (!match) return { about: text };
  try {
    const meta = JSON.parse(match[1]) as { name?: string; bio?: string; photo?: string };
    const cleanAbout = text.replace(AUTHOR_META_REGEX, "").trim();
    return {
      about: cleanAbout,
      authorName: meta.name,
      authorBio: meta.bio,
      authorPhotoPath: meta.photo,
    };
  } catch {
    return { about: text };
  }
}

export function injectAuthorMeta(
  about: string,
  meta: { authorName?: string; authorBio?: string; authorPhotoPath?: string },
): string {
  const cleanAbout = about.replace(AUTHOR_META_REGEX, "").trim();
  const payload: Record<string, string> = {};
  if (meta.authorName) payload.name = meta.authorName;
  if (meta.authorBio) payload.bio = meta.authorBio;
  if (meta.authorPhotoPath) payload.photo = meta.authorPhotoPath;
  if (Object.keys(payload).length === 0) return cleanAbout;
  return `${cleanAbout}\n\n<!--author:${JSON.stringify(payload)}-->`.trim();
}

export function catalogCovers(products: BookProduct[]) {
  const display = products.find((product) => product.isDisplay);
  const ranked = display
    ? [display]
    : [...products].sort(
        (left, right) => Number(left.kind === "e_copy") - Number(right.kind === "e_copy"),
      );
  const first = (pick: (product: BookProduct) => string | null) =>
    ranked.map(pick).find((url): url is string => Boolean(url)) ?? null;

  return {
    front: first((product) => product.frontCoverUrl),
    back: first((product) => product.backCoverUrl),
    design: first((product) => product.designCoverUrl || product.frontCoverUrl),
  };
}

export function normalizeBookTitle(name: string): string {
  if (!name) return "";
  let clean = name.trim().toLowerCase();

  clean = clean.replace(
    /\s*[\(\[]\s*(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?\s*[\)\]]$/i,
    "",
  );

  clean = clean.replace(
    /\s*[-–—:|/]\s*(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?$/i,
    "",
  );

  clean = clean.replace(
    /\s+(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?$/i,
    "",
  );

  return clean.trim();
}

export function normalizeBookSlug(slug: string): string {
  if (!slug) return "";
  return slug
    .toLowerCase()
    .replace(
      /-(hard[-]?copy|soft[-]?copy|hardcover|softcover|paperback|e[-]?copy|e[-]?book|ebook|digital|pdf|print)(-edition)?$/i,
      "",
    )
    .trim();
}

export function getCleanBookTitle(name?: string, slug?: string): string {
  if (slug === "hard-copy" || slug === "e-copy") {
    return "Sacred But Fully Known";
  }
  if (!name) return "Book Details";
  const clean = name
    .replace(
      /\s*[\(\[]\s*(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?\s*[\)\]]$/i,
      "",
    )
    .replace(
      /\s*[-–—:|/]\s*(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?$/i,
      "",
    )
    .replace(
      /\s+(hard[- ]?copy|soft[- ]?copy|hardcover|softcover|paperback|e[- ]?copy|e[- ]?book|ebook|digital|pdf|print)(\s+edition|\s+copy)?$/i,
      "",
    )
    .trim();
  return clean || name;
}

export function bookFamilyKey(product: BookProduct): string {
  if (product.familySlug) return product.familySlug;
  if (product.slug === "hard-copy" || product.slug === "e-copy") return "sacred-but-fully-known";
  return normalizeBookSlug(product.slug) || product.slug;
}

export function groupCatalogBooks(products: BookProduct[]): CatalogBook[] {
  const groups = new Map<string, BookProduct[]>();
  for (const product of products) {
    const key = bookFamilyKey(product);
    const list = groups.get(key) ?? [];
    list.push(product);
    groups.set(key, list);
  }

  return [...groups.entries()]
    .map(([familySlug, formats]) => {
      const sorted = [...formats].sort(
        (left, right) => Number(left.kind === "e_copy") - Number(right.kind === "e_copy"),
      );
      const primary = sorted.find((product) => product.isDisplay) ?? sorted[0];
      const narrative = sorted.find((product) => product.kind === "hard_copy") ?? primary;
      const coverSource =
        sorted.find((product) => product.frontCoverUrl || product.designCoverUrl) ?? primary;
      const aboutSource = sorted.find((product) => product.about?.trim()) ?? primary;
      const authorSource =
        sorted.find((product) => product.authorName?.trim() || product.authorBio?.trim()) ?? primary;
      const authorPhotoSource =
        sorted.find((product) => product.authorPhotoUrl) ?? authorSource ?? coverSource;
      return {
        familySlug,
        name: getCleanBookTitle(primary.name, primary.slug),
        description: narrative.description || primary.description,
        about: aboutSource.about,
        authorName: authorSource.authorName,
        authorBio: authorSource.authorBio,
        frontCoverUrl: coverSource.frontCoverUrl,
        backCoverUrl: coverSource.backCoverUrl,
        designCoverUrl: coverSource.designCoverUrl,
        authorPhotoUrl: authorPhotoSource.authorPhotoUrl,
        isDisplay: sorted.some((product) => product.isDisplay),
        hasEbook: sorted.some((product) => product.hasEbook),
        fromPriceKobo: Math.min(...sorted.map((product) => product.priceKobo)),
        formats: sorted,
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function formatKindLabel(kind: ProductKind) {
  return kind === "e_copy" ? "E-copy" : "Hard copy";
}

export function formatProductSlug(familySlug: string, kind: ProductKind, kinds: ProductKind[]) {
  if (kinds.length === 1) return familySlug;
  return kind === "hard_copy" ? familySlug : `${familySlug}-e-copy`;
}

export function areSameBook(a: BookProduct, b: BookProduct): boolean {
  if (!a || !b) return false;
  if (a.id && b.id && a.id === b.id) return true;
  if (a.slug === b.slug) return true;
  if (a.familySlug && b.familySlug) return a.familySlug === b.familySlug;
  if (bookFamilyKey(a) === bookFamilyKey(b)) return true;

  const isDefaultA = a.slug === "hard-copy" || a.slug === "e-copy";
  const isDefaultB = b.slug === "hard-copy" || b.slug === "e-copy";
  if (isDefaultA && isDefaultB) {
    return true;
  }
  if (isDefaultA !== isDefaultB) {
    return false;
  }

  const authorA = a.authorName?.trim().toLowerCase();
  const authorB = b.authorName?.trim().toLowerCase();
  if (authorA && authorB && authorA !== authorB) {
    return false;
  }

  const normTitleA = normalizeBookTitle(a.name);
  const normTitleB = normalizeBookTitle(b.name);
  if (normTitleA && normTitleB && normTitleA === normTitleB) {
    return true;
  }

  const normSlugA = normalizeBookSlug(a.slug);
  const normSlugB = normalizeBookSlug(b.slug);
  if (normSlugA && normSlugB && normSlugA === normSlugB) {
    return true;
  }

  if (normTitleA && normTitleB) {
    if (normTitleA.startsWith(normTitleB) || normTitleB.startsWith(normTitleA)) {
      return true;
    }
  }

  return false;
}

export const defaultBookProducts: BookProduct[] = [
  {
    id: null,
    slug: "hard-copy",
    familySlug: "sacred-but-fully-known",
    name: "Hard copy",
    description: "A beautiful printed copy delivered to your door step",
    priceKobo: 350_000,
    deliveryFeeKobo: 190_200,
    kind: "hard_copy",
    frontCoverUrl: null,
    backCoverUrl: null,
    designCoverUrl: null,
    authorPhotoUrl: "/images/author.jpg",
    hasEbook: false,
    isDisplay: false,
    about: "",
    authorName: "Funke Allen",
    authorBio:
      "The author is a passionate storyteller whose work is rooted in the belief that every experience carries a story worth telling. With a deep appreciation for human connection, personal growth, and the complexity of everyday life, their writing explores the moments that shape us and the choices that define who we become.",
  },
  {
    id: null,
    slug: "e-copy",
    familySlug: "sacred-but-fully-known",
    name: "E-copy",
    description: "Read instantly on your device. Available in PDF format",
    priceKobo: 350_000,
    deliveryFeeKobo: 0,
    kind: "e_copy",
    frontCoverUrl: null,
    backCoverUrl: null,
    designCoverUrl: null,
    authorPhotoUrl: "/images/author.jpg",
    hasEbook: false,
    isDisplay: false,
    about: "",
    authorName: "Funke Allen",
    authorBio:
      "The author is a passionate storyteller whose work is rooted in the belief that every experience carries a story worth telling. With a deep appreciation for human connection, personal growth, and the complexity of everyday life, their writing explores the moments that shape us and the choices that define who we become.",
  },
];

const defaultsByKind = {
  hard_copy: defaultBookProducts[0],
  e_copy: defaultBookProducts[1],
} as const;

export function defaultProductFor(kind: ProductKind) {
  return defaultsByKind[kind];
}

export function normalizeProductKind(value: unknown): ProductKind | null {
  const kind = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");

  if (kind === "e-book" || kind === "ebook" || kind === "e-copy" || kind === "ecopy") {
    return "e_copy";
  }
  if (kind === "hard-copy" || kind === "hardcopy" || kind === "hard-book" || kind === "hardbook") {
    return "hard_copy";
  }
  return null;
}

export function slugifyProduct(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function moneyToKobo(value: unknown) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount);
}

export function productFromInput(input: {
  kind: ProductKind;
  name?: unknown;
  description?: unknown;
  slug?: unknown;
  familySlug?: unknown;
  priceKobo?: unknown;
  priceNaira?: unknown;
  deliveryFeeKobo?: unknown;
  deliveryFeeNaira?: unknown;
  about?: unknown;
  authorName?: unknown;
  authorBio?: unknown;
  authorPhotoPath?: unknown;
}) {
  const defaults = defaultProductFor(input.kind);
  const name = String(input.name ?? "").trim() || defaults.name;
  const description = String(input.description ?? "").trim() || defaults.description;
  const familySlug =
    slugifyProduct(String(input.familySlug ?? input.slug ?? "")) ||
    slugifyProduct(name) ||
    defaults.slug;
  const slug = slugifyProduct(String(input.slug ?? "")) || familySlug || defaults.slug;
  const priceKobo =
    input.priceKobo === undefined || input.priceKobo === null || input.priceKobo === ""
      ? input.priceNaira === undefined || input.priceNaira === null || input.priceNaira === ""
        ? defaults.priceKobo
        : moneyToKobo(Number(input.priceNaira) * 100)
      : moneyToKobo(input.priceKobo);
  const deliveryFeeKobo =
    input.kind === "e_copy"
      ? 0
      : input.deliveryFeeKobo === undefined ||
          input.deliveryFeeKobo === null ||
          input.deliveryFeeKobo === ""
        ? input.deliveryFeeNaira === undefined ||
          input.deliveryFeeNaira === null ||
          input.deliveryFeeNaira === ""
          ? defaults.deliveryFeeKobo
          : moneyToKobo(Number(input.deliveryFeeNaira) * 100)
        : moneyToKobo(input.deliveryFeeKobo);

  if (name.length < 2 || name.length > 80) {
    return { error: "Name must be between 2 and 80 characters." };
  }
  const rawAbout = String(input.about ?? "").trim();
  const authorName = String(input.authorName ?? "").trim();
  const authorBio = String(input.authorBio ?? "").trim();
  const authorPhotoPath = input.authorPhotoPath ? String(input.authorPhotoPath).trim() : undefined;

  if (description.length > 500) {
    return { error: "Description must be 500 characters or fewer." };
  }
  if (rawAbout.length > 4000) {
    return { error: "About this book must be 4000 characters or fewer." };
  }
  if (authorName.length > 120) {
    return { error: "Author name must be 120 characters or fewer." };
  }
  if (authorBio.length > 4000) {
    return { error: "Author biography must be 4000 characters or fewer." };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { error: "Slug can only use lowercase letters, numbers, and hyphens." };
  }
  if (priceKobo === null || deliveryFeeKobo === null) {
    return {
      error:
        input.kind === "e_copy"
          ? "Price must be zero or greater."
          : "Price and delivery fee must be zero or greater.",
    };
  }

  // Inject author metadata into about as a backward-compatible safety net
  const aboutWithMeta = injectAuthorMeta(rawAbout, { authorName, authorBio, authorPhotoPath });

  return {
    product: {
      slug,
      family_slug: familySlug,
      name,
      description,
      price_kobo: priceKobo,
      delivery_fee_kobo: deliveryFeeKobo,
      kind: input.kind,
      about: aboutWithMeta,
      author_name: authorName,
      author_bio: authorBio,
      ...(authorPhotoPath ? { author_photo_path: authorPhotoPath } : {}),
    },
    rawAbout,
  };
}

export function productUpdateFromInput(
  existing: BookProduct,
  input: {
    kind?: unknown;
    name?: unknown;
    description?: unknown;
    slug?: unknown;
    familySlug?: unknown;
    priceKobo?: unknown;
    priceNaira?: unknown;
    deliveryFeeKobo?: unknown;
    deliveryFeeNaira?: unknown;
    about?: unknown;
    authorName?: unknown;
    authorBio?: unknown;
    authorPhotoPath?: unknown;
  },
) {
  const kind =
    input.kind === undefined || input.kind === null || input.kind === ""
      ? existing.kind
      : normalizeProductKind(input.kind);
  if (!kind) return { error: "kind must be e-book or hard-copy." };

  const priceProvided = input.priceKobo !== undefined || input.priceNaira !== undefined;
  const deliveryProvided =
    input.deliveryFeeKobo !== undefined || input.deliveryFeeNaira !== undefined;

  return productFromInput({
    kind,
    name: input.name === undefined ? existing.name : input.name,
    description: input.description === undefined ? existing.description : input.description,
    slug: input.slug === undefined ? existing.slug : input.slug,
    familySlug: input.familySlug === undefined ? existing.familySlug : input.familySlug,
    priceKobo: priceProvided ? input.priceKobo : existing.priceKobo,
    priceNaira: priceProvided ? input.priceNaira : undefined,
    deliveryFeeKobo: deliveryProvided ? input.deliveryFeeKobo : existing.deliveryFeeKobo,
    deliveryFeeNaira: deliveryProvided ? input.deliveryFeeNaira : undefined,
    about: input.about === undefined ? existing.about : input.about,
    authorName: input.authorName === undefined ? existing.authorName : input.authorName,
    authorBio: input.authorBio === undefined ? existing.authorBio : input.authorBio,
    authorPhotoPath: input.authorPhotoPath,
  });
}

export function mapProduct(row: {
  id: string;
  slug: string;
  family_slug?: string | null;
  name: string;
  description: string | null;
  price_kobo: number;
  delivery_fee_kobo: number;
  kind: ProductKind;
  front_cover_path?: string | null;
  back_cover_path?: string | null;
  design_cover_path?: string | null;
  author_photo_path?: string | null;
  file_path?: string | null;
  is_display?: boolean | null;
  about?: string | null;
  author_name?: string | null;
  author_bio?: string | null;
}): BookProduct {
  const meta = extractAuthorMeta(row.about);
  const resolvedAuthorName = (row.author_name ? String(row.author_name).trim() : "") || meta.authorName || "";
  const resolvedAuthorBio = (row.author_bio ? String(row.author_bio).trim() : "") || meta.authorBio || "";
  const resolvedAuthorPhotoPath = row.author_photo_path || meta.authorPhotoPath || null;
  const familySlug =
    (row.family_slug ? String(row.family_slug).trim() : "") ||
    (row.slug === "hard-copy" || row.slug === "e-copy"
      ? "sacred-but-fully-known"
      : normalizeBookSlug(row.slug) || row.slug);

  return {
    id: row.id,
    slug: row.slug,
    familySlug,
    name: row.name,
    description: row.description ?? "",
    priceKobo: row.price_kobo,
    deliveryFeeKobo: row.delivery_fee_kobo,
    kind: row.kind,
    frontCoverUrl: coverPublicUrl(row.front_cover_path),
    backCoverUrl: coverPublicUrl(row.back_cover_path),
    designCoverUrl: coverPublicUrl(row.design_cover_path),
    authorPhotoUrl: coverPublicUrl(resolvedAuthorPhotoPath),
    hasEbook: Boolean(row.file_path),
    isDisplay: Boolean(row.is_display),
    about: meta.about,
    authorName: resolvedAuthorName,
    authorBio: resolvedAuthorBio,
  };
}

export function displayAbout(product: BookProduct | null | undefined) {
  const text = product?.about.trim() ?? "";
  if (!text) return null;
  return text.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
}
