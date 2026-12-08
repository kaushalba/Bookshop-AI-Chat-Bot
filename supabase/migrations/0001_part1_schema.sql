-- =============================================================================
-- Part 1 Schema: Bookshop Website (No AI)
-- Tables: branches, books, stock, profiles
-- Includes: indexes, triggers, helper functions, and strict Row Level Security
-- =============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  address text not null,
  hours text not null,
  phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text unique,
  description text not null default '',
  language text not null default 'English',
  price numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stock (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  unique (book_id, branch_id)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Indexes (Search & Lookup Performance)
-- -----------------------------------------------------------------------------

create index if not exists idx_books_title on public.books using gin (to_tsvector('simple', title));
create index if not exists idx_books_author on public.books using gin (to_tsvector('simple', author));
create index if not exists idx_books_language on public.books (language);
create index if not exists idx_stock_book_id on public.stock (book_id);
create index if not exists idx_stock_branch_id on public.stock (branch_id);

-- -----------------------------------------------------------------------------
-- 3. Functions & Triggers
-- -----------------------------------------------------------------------------

-- Automatically keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_branches_updated_at on public.branches;
create trigger trg_branches_updated_at
  before update on public.branches
  for each row execute function public.set_updated_at();

drop trigger if exists trg_books_updated_at on public.books;
create trigger trg_books_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

drop trigger if exists trg_stock_updated_at on public.stock;
create trigger trg_stock_updated_at
  before update on public.stock
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create customer profile when a user registers via Supabase Auth
-- Always forces role = 'customer' regardless of signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent users from promoting themselves to staff via client API
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    -- Allow privileged DB roles (postgres / service_role) in SQL Editor or admin tasks
    if current_user not in ('postgres', 'service_role', 'supabase_admin') then
      raise exception 'Permission denied: users cannot modify their own role.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- Helper function to check whether the current authenticated user is staff
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'staff'
  );
$$;

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.branches enable row level security;
alter table public.books enable row level security;
alter table public.stock enable row level security;
alter table public.profiles enable row level security;

-- Branches: public read, staff write
drop policy if exists "Branches are publicly readable" on public.branches;
create policy "Branches are publicly readable"
  on public.branches for select
  using (true);

drop policy if exists "Only staff can insert branches" on public.branches;
create policy "Only staff can insert branches"
  on public.branches for insert
  with check (public.is_staff());

drop policy if exists "Only staff can update branches" on public.branches;
create policy "Only staff can update branches"
  on public.branches for update
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "Only staff can delete branches" on public.branches;
create policy "Only staff can delete branches"
  on public.branches for delete
  using (public.is_staff());

-- Books: public read, staff write
drop policy if exists "Books are publicly readable" on public.books;
create policy "Books are publicly readable"
  on public.books for select
  using (true);

drop policy if exists "Only staff can insert books" on public.books;
create policy "Only staff can insert books"
  on public.books for insert
  with check (public.is_staff());

drop policy if exists "Only staff can update books" on public.books;
create policy "Only staff can update books"
  on public.books for update
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "Only staff can delete books" on public.books;
create policy "Only staff can delete books"
  on public.books for delete
  using (public.is_staff());

-- Stock: public read, staff write
drop policy if exists "Stock is publicly readable" on public.stock;
create policy "Stock is publicly readable"
  on public.stock for select
  using (true);

drop policy if exists "Only staff can insert stock" on public.stock;
create policy "Only staff can insert stock"
  on public.stock for insert
  with check (public.is_staff());

drop policy if exists "Only staff can update stock" on public.stock;
create policy "Only staff can update stock"
  on public.stock for update
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "Only staff can delete stock" on public.stock;
create policy "Only staff can delete stock"
  on public.stock for delete
  using (public.is_staff());

-- Profiles: users read/update own profile; staff can read all profiles
-- Role changes are blocked by trg_prevent_role_escalation
drop policy if exists "Users can view own profile or staff can view all" on public.profiles;
create policy "Users can view own profile or staff can view all"
  on public.profiles for select
  using (auth.uid() = id or public.is_staff());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
