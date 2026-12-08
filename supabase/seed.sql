-- =============================================================================
-- Part 1 Seed Data: Sample Branches, Books, and Branch Stock
-- Safe to re-run (uses ON CONFLICT)
-- =============================================================================

insert into public.branches (name, address, hours, phone)
values
  ('Colombo Fort', '42 York Street, Colombo 01', 'Mon-Sat 9:00 AM - 7:30 PM, Sun 10:00 AM - 5:00 PM', '+94 11 234 5678'),
  ('Kandy City', '18 Dalada Veediya, Kandy', 'Mon-Sat 9:00 AM - 7:00 PM, Sun Closed', '+94 81 222 3344'),
  ('Galle Fort', '7 Pedlar Street, Galle', 'Daily 9:30 AM - 6:30 PM', '+94 91 223 4455')
on conflict (name) do update
set address = excluded.address,
    hours = excluded.hours,
    phone = excluded.phone;

insert into public.books (title, author, isbn, description, language, price)
values
  ('Gamperaliya', 'Martin Wickramasinghe', '9789550000012', 'Classic Sinhala novel exploring social change in rural southern Sri Lanka.', 'Sinhala', 1450.00),
  ('Madol Doova', 'Martin Wickramasinghe', '9789550000029', 'Beloved coming-of-age adventure set on a small island in southern Sri Lanka.', 'Sinhala', 1200.00),
  ('Running in the Family', 'Michael Ondaatje', '9780679746690', 'A vivid memoir capturing Sri Lankan family history and storytelling.', 'English', 2850.00),
  ('The Seven Moons of Maali Almeida', 'Shehan Karunatilaka', '9781914548000', 'Booker Prize-winning dark comedy and mystery set in 1990 Colombo.', 'English', 3400.00),
  ('Ponniyin Selvan (Vol. 1)', 'Kalki Krishnamurthy', '9788184760019', 'Epic Tamil historical novel following the Chola dynasty.', 'Tamil', 1950.00),
  ('Clean Code', 'Robert C. Martin', '9780132350884', 'A handbook of agile software craftsmanship for writing maintainable code.', 'English', 7800.00)
on conflict (isbn) do update
set title = excluded.title,
    author = excluded.author,
    description = excluded.description,
    language = excluded.language,
    price = excluded.price;

-- Seed stock (intentionally leaves some titles at 0 in one branch for testing)
insert into public.stock (book_id, branch_id, quantity)
select b.id, br.id, v.quantity
from (
  values
    ('9789550000012', 'Colombo Fort', 12),
    ('9789550000012', 'Kandy City', 5),
    ('9789550000012', 'Galle Fort', 0),
    ('9789550000029', 'Colombo Fort', 18),
    ('9789550000029', 'Kandy City', 9),
    ('9789550000029', 'Galle Fort', 4),
    ('9780679746690', 'Colombo Fort', 7),
    ('9780679746690', 'Kandy City', 0),
    ('9780679746690', 'Galle Fort', 3),
    ('9781914548000', 'Colombo Fort', 10),
    ('9781914548000', 'Kandy City', 4),
    ('9781914548000', 'Galle Fort', 6),
    ('9788184760019', 'Colombo Fort', 8),
    ('9788184760019', 'Kandy City', 6),
    ('9788184760019', 'Galle Fort', 0),
    ('9780132350884', 'Colombo Fort', 3),
    ('9780132350884', 'Kandy City', 0),
    ('9780132350884', 'Galle Fort', 0)
) as v(isbn, branch_name, quantity)
join public.books b on b.isbn = v.isbn
join public.branches br on br.name = v.branch_name
on conflict (book_id, branch_id) do update
set quantity = excluded.quantity;
