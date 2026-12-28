-- Run once in Supabase SQL Editor only for existing projects missing public.feedback.
-- If the table already exists the transaction stops without changing it.
begin;
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  topic text not null check(topic in ('AI','Translation','Services','Other')),
  message text not null check(length(trim(message)) between 1 and 1500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
revoke all on public.feedback from public, anon, authenticated;
grant insert(topic,message),select,update(resolved) on public.feedback to authenticated;
create policy submit on public.feedback for insert to authenticated with check (user_id = (select auth.uid()));
create policy read_feedback on public.feedback for select to authenticated using (
 user_id = (select auth.uid()) or (select auth.jwt() -> 'app_metadata' ->> 'finguide_role') = 'reviewer'
);
create policy review on public.feedback for update to authenticated using (
 (select auth.jwt() -> 'app_metadata' ->> 'finguide_role') = 'reviewer'
);

-- Block lower-assurance sessions for accounts with a verified factor.
create function public.feedback_session_ok() returns boolean language sql stable
security definer set search_path = '' as $$
  select exists (select 1 from auth.users where id = auth.uid()) and
    (coalesce(auth.jwt()->>'aal','') = 'aal2' or not exists (
      select 1 from auth.mfa_factors where user_id = auth.uid() and status = 'verified'
    ));
$$;
revoke all on function public.feedback_session_ok() from public,anon;
grant execute on function public.feedback_session_ok() to authenticated;
create policy feedback_session on public.feedback as restrictive to authenticated
  using ((select public.feedback_session_ok()));
notify pgrst, 'reload schema';
commit;
