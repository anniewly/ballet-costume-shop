-- The Tutu Shop: one-time Supabase setup.
-- Paste all of this into Supabase > SQL Editor > New query, and click Run.
-- It is safe to run again; it won't delete anything.

-- Costumes ------------------------------------------------------------------
create table if not exists public.costumes (
  slug         text primary key
               check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),       -- e.g. swan-lake-white-tutu (also the photo folder name)
  name         text not null,
  category     text not null
               check (category in ('tutus', 'leotards', 'character', 'kids')),
  price        numeric(10, 2) not null check (price >= 0),      -- in dollars, e.g. 389.00
  description  text,
  fabric       text,
  sizes        text[] not null default '{XS,S,M,L}',            -- any of XS, S, M, L
  featured     boolean not null default false,                  -- shown on the home page
  for_sale     boolean not null default true,                   -- untick to hide without deleting
  sort_order   integer not null default 100,                    -- lower numbers show first
  created_at   timestamptz not null default now()
);

comment on table public.costumes is
  'Costumes shown in the shop. Photos go in Storage > costume-photos > <slug>/.';

-- Orders --------------------------------------------------------------------
create table if not exists public.orders (
  id             text primary key,                              -- e.g. TEST-4F7K2Q
  created_at     timestamptz not null default now(),
  status         text not null default 'test',                  -- test, new, shipped, cancelled
  customer_name  text not null,
  email          text not null,
  address_line1  text not null,
  address_line2  text,
  city           text not null,
  state          text not null,
  postal_code    text not null,
  items          jsonb not null,                                -- [{ slug, name, size, quantity, unit_price }]
  subtotal       numeric(10, 2) not null,
  shipping       numeric(10, 2) not null,
  total          numeric(10, 2) not null
);

comment on table public.orders is 'Orders placed on the website.';

-- Only the website's server (using the secret key) can read or write these
-- tables. Row level security with no policies blocks everyone else.
alter table public.costumes enable row level security;
alter table public.orders enable row level security;

-- Photos --------------------------------------------------------------------
-- A public bucket: anyone can view a photo by its link, but only you (in the
-- dashboard) and the website's server can upload or delete. 5 MB per photo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'costume-photos', 'costume-photos', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do nothing;
