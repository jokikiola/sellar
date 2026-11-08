import { Suspense } from "react";
import { AdminListSkeleton } from "@/components/admin/page-skeletons";
import { ReviewsManager } from "@/components/admin/reviews-manager";
import { requireAdminPage } from "@/lib/admin/guard";
import { loadReviews } from "@/lib/admin/store";
import { listBookProducts } from "@/lib/products.server";

export const metadata = { title: "Reviews" };

async function ReviewsPage() {
  const { admin } = await requireAdminPage();
  const [reviews, products] = await Promise.all([
    loadReviews(admin),
    listBookProducts(),
  ]);
  return <ReviewsManager reviews={reviews} products={products} />;
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<AdminListSkeleton columns={5} />}>
      <ReviewsPage />
    </Suspense>
  );
}
