# Supabase setup

1. **Create/open your project** at [supabase.com](https://supabase.com) and grab:
   - Project URL — `Project Settings → API → Project URL`
   - Publishable (anon) key — already provided: `sb_publishable_ibqahy3POd5IWWN_lXVO5A_UsVwsf5x`

   Paste the Project URL into [`js/config.js`](../js/config.js) (`SUPABASE_URL`), replacing the placeholder.

2. **Run the schema**: open `SQL Editor → New query` in the Supabase dashboard, paste the contents of [`schema.sql`](./schema.sql), and run it. This creates all tables, RLS policies, and the three storage buckets (`product-images`, `gallery-images`, `avatars`).

3. **(Optional) Seed sample data**: run [`seed.sql`](./seed.sql) the same way to populate categories, products, testimonials, and FAQs so the public site has real content to render immediately.

4. **Create your first admin login**: `Authentication → Users → Add user` (email + password). A matching row is auto-created in `public.profiles` with `role = 'staff'` by the `handle_new_user` trigger — run this to promote it to admin:
   ```sql
   update public.profiles set role = 'admin' where id = '<the new user''s UUID>';
   ```

5. **Note on the "Users" admin module**: it manages the `profiles` table (name/role/avatar) for accounts that already exist. Creating or deleting actual login accounts requires the Supabase **service role** key, which must never be shipped to a static frontend — do that from the dashboard (step 4) or a secure server-side function instead.

## Table reference
See the top-level plan or `schema.sql` comments for the full table list: `profiles`, `categories`, `products`, `customers`, `orders`, `order_items`, `testimonials`, `gallery`, `faqs`, `messages`, `activity_logs`, `notifications`.
