-- Group hard-copy and e-copy rows that belong to the same book.
alter table public.products
  add column if not exists family_slug text;

update public.products
set family_slug = case
  when slug in ('hard-copy', 'e-copy') then 'sacred-but-fully-known'
  else regexp_replace(
    lower(slug),
    '-(hard-?copy|soft-?copy|hardcover|softcover|paperback|e-?copy|e-?book|ebook|digital|pdf|print)(-edition)?$',
    ''
  )
end
where family_slug is null or btrim(family_slug) = '';

update public.products
set family_slug = slug
where family_slug is null or btrim(family_slug) = '';

alter table public.products
  alter column family_slug set not null;

alter table public.products
  drop constraint if exists products_family_slug_length;

alter table public.products
  add constraint products_family_slug_length check (char_length(family_slug) between 1 and 80);

create unique index if not exists products_family_kind_idx
  on public.products (family_slug, kind);

create index if not exists products_family_slug_idx
  on public.products (family_slug);
