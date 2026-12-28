import { redirect } from "next/navigation";

export default async function DetailsRedirect({
  searchParams,
}: {
  searchParams: Promise<{ format?: string; order?: string }>;
}) {
  const { format, order } = await searchParams;
  const params = new URLSearchParams();
  if (format) params.set("format", format);
  if (order) params.set("order", order);
  const query = params.toString();
  redirect(`/book-details${query ? `?${query}` : ""}`);
}
