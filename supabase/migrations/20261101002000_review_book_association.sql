-- Associate reviews with specific books / products
alter table public.reviews
  add column if not exists product_id uuid references public.products(id) on delete set null,
  add column if not exists book_slug text,
  add column if not exists book_title text;

create index if not exists idx_reviews_product_id on public.reviews(product_id);
create index if not exists idx_reviews_book_slug on public.reviews(book_slug);
