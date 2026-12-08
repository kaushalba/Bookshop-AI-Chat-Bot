# Part 1 Database Schema & Access Design

## Scope Boundary
Part 1 covers **catalog, branch stock, customer accounts, and staff management** only. No payments, carts, online checkout, or AI/RAG tables exist in Part 1.

## Entities (`supabase/migrations/0001_part1_schema.sql`)

| Table | Key Columns | Access Policy (RLS) |
| --- | --- | --- |
| `branches` | `id`, `name` (unique), `address`, `hours`, `phone` | Public `SELECT`; Staff-only `INSERT/UPDATE/DELETE` |
| `books` | `id`, `title`, `author`, `isbn` (unique), `description`, `language`, `price` (>= 0) | Public `SELECT`; Staff-only `INSERT/UPDATE/DELETE` |
| `stock` | `id`, `book_id` -> `books`, `branch_id` -> `branches`, `quantity` (>= 0), unique `(book_id, branch_id)` | Public `SELECT`; Staff-only `INSERT/UPDATE/DELETE` |
| `profiles` | `id` -> `auth.users`, `full_name`, `role` (`'customer' \| 'staff'`) | Self or Staff `SELECT`; Self `UPDATE` (role locked by trigger) |

## Security Controls
1. **Signup Default**: `on_auth_user_created` (`handle_new_user()`) forces `role = 'customer'` on every new user.
2. **Self-Escalation Lock**: `trg_prevent_role_escalation` blocks updates to `profiles.role` unless executed by a privileged database role (`postgres`, `service_role`, `supabase_admin`).
3. **Defense in Depth**: Next.js middleware (`src/middleware.ts`), Server Component/Action guards (`requireStaff()`), and Supabase RLS all verify `role === 'staff'` independently.
