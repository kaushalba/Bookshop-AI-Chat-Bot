# Part 1 Production Launch Checklist (No AI)

Complete all checks before merging Part 1 into production and starting Part 2.

## 1. Automated & Build Verification
- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm run test:part1` passes all validation, service, and RBAC tests
- [ ] `npm run build` completes cleanly

## 2. Supabase Production Verification
- [ ] `supabase/migrations/0001_part1_schema.sql` applied on production Supabase project
- [ ] RLS confirmed `true` on `books`, `branches`, `stock`, and `profiles`
- [ ] Custom SMTP configured and **Confirm email** enabled for production customer signups
- [ ] Initial staff account promoted via SQL Editor (`update public.profiles set role = 'staff' ...`)

## 3. Vercel Deployment
- [ ] Repository connected to Vercel (`main` branch)
- [ ] Environment variables set in Vercel Project Settings:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (Server-only, never `NEXT_PUBLIC_*`)
- [ ] `/api/health` returns `{"status":"ok","supabase":"connected"}`
- [ ] Smoke test: search books, compare 3 books, check branch stock, test customer cannot access `/staff/books` or `/staff/stock`, test staff can update price & stock
