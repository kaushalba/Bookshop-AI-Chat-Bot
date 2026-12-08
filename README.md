# Bookshop Website & AI Chatbot

Built strictly in two parts following [AGENTIC_GUIDE.md](./AGENTIC_GUIDE.md):

- **Part 1 (Current)**: Next.js + Supabase Bookshop Catalog, Branch Stock & Staff Portal (no AI, no payments/online orders).
- **Part 2 (Upcoming)**: AI Chatbot add-on using Gemini API + Supabase `pgvector` RAG.

## Part 1 Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and add your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

3. Run the Supabase SQL scripts in the Supabase Dashboard -> **SQL Editor**:
   - `supabase/migrations/0001_part1_schema.sql` (tables, indexes, triggers, RLS policies)
   - `supabase/seed.sql` (sample branches, books, and stock)
   - `supabase/queries.sql` (operational queries & staff promotion helper)

4. Run the development server:
   ```bash
   npm run dev
   ```
