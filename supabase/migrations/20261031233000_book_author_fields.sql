-- Add author name, author biography, and author picture path to products table
alter table public.products
  add column if not exists author_name text not null default '',
  add column if not exists author_bio text not null default '',
  add column if not exists author_photo_path text;

alter table public.products
  drop constraint if exists products_author_bio_length;

alter table public.products
  add constraint products_author_bio_length check (char_length(author_bio) <= 4000);
