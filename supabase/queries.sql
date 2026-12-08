-- =============================================================================
-- Useful Supabase SQL Queries for Part 1 (Website Operations & Verification)
-- Run these in Supabase Dashboard -> SQL Editor as needed
-- =============================================================================

-- 1. Promote an existing registered user to 'staff' (run as postgres in SQL Editor)
-- Replace the email with your staff user's registered email:
update public.profiles
set role = 'staff'
where id = (
  select id from auth.users where email = 'staff@bookshop.lk'
);

-- 2. Search books by title or author (case-insensitive)
select id, title, author, language, price
from public.books
where title ilike '%Maali%' or author ilike '%Martin%'
order by title asc;

-- 3. Compare up to 3 books side by side with total available stock
select
  b.id,
  b.title,
  b.author,
  b.language,
  b.price,
  b.description,
  coalesce(sum(s.quantity), 0) as total_stock
from public.books b
left join public.stock s on s.book_id = b.id
where b.isbn in ('9789550000012', '9780679746690', '9781914548000')
group by b.id;

-- 4. Check which branches have a specific book in stock
select
  b.title,
  br.name as branch_name,
  br.address,
  br.hours,
  br.phone,
  s.quantity,
  case when s.quantity > 0 then 'In Stock' else 'Out of Stock' end as status
from public.stock s
join public.books b on b.id = s.book_id
join public.branches br on br.id = s.branch_id
where b.isbn = '9789550000012'
order by s.quantity desc, br.name asc;

-- 5. View full catalog availability matrix across all branches
select
  b.title,
  b.price,
  br.name as branch,
  coalesce(s.quantity, 0) as quantity
from public.books b
cross join public.branches br
left join public.stock s on s.book_id = b.id and s.branch_id = br.id
order by b.title, br.name;

-- 6. Staff query: update a book's price
update public.books
set price = 1550.00
where isbn = '9789550000012';

-- 7. Staff query: upsert stock quantity for a book at a branch
insert into public.stock (book_id, branch_id, quantity)
select b.id, br.id, 15
from public.books b, public.branches br
where b.isbn = '9789550000012'
  and br.name = 'Galle Fort'
on conflict (book_id, branch_id) do update
set quantity = excluded.quantity;

-- 8. Verify RLS is enabled on all Part 1 tables
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('books', 'branches', 'stock', 'profiles');
