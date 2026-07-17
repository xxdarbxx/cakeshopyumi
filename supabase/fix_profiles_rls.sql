-- ============================================================================
-- Security fix: tighten profiles RLS so staff can't self-promote to admin.
-- Run this once in the Supabase SQL Editor against an existing project that
-- already ran the original schema.sql (this file is now folded into
-- schema.sql for fresh installs, so new projects don't need this).
-- ============================================================================

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
drop policy if exists "profiles_authenticated_all" on public.profiles;

create policy "profiles_update_self_non_role" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

create policy "profiles_update_admin" on public.profiles for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
