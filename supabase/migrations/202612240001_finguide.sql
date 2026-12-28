begin;
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  user_type text, arrival_status text, personal_id_status text, address_status text,
  bank_status text, interests text[], updated_at timestamptz default now()
);
-- Existing installations may use jsonb for interests. Validate both array formats.
alter table public.profiles add constraint guide_answers check (
  user_type in ('student','employee','job-seeker','family','other') and
  arrival_status in ('not-arrived','recently-arrived','long-term') and
  personal_id_status in ('yes','no','in-progress') and
  address_status in ('yes','no','in-progress') and bank_status in ('yes','no','in-progress') and
  (interests is null or (jsonb_typeof(to_jsonb(interests)) = 'array'
    and jsonb_array_length(to_jsonb(interests)) <= 6 and
    to_jsonb(interests) <@ '["immigration","employment","healthcare","education","housing","general"]'::jsonb))
) not valid;
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select,insert,update on public.profiles to authenticated;
-- Restrictive policy also applies when older permissive policies exist.
create policy guide_owner_guard on public.profiles as restrictive for all
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy guide_owner on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create table if not exists public.user_tasks (
  user_id uuid references auth.users on delete cascade default auth.uid(),
  task_id text check (task_id ~ '^[a-z-]{1,60}$'),
  status text not null check (status in ('pending','started','completed')),
  updated_at timestamptz not null default now(),
  primary key(user_id,task_id)
);
-- Upgrade pre-Phase 2 installations without replacing task IDs or history.
-- A duplicate owner/task pair aborts the transaction for manual reconciliation.
do $upgrade$
begin
  if not exists (select from information_schema.columns
    where table_schema='public' and table_name='user_tasks' and column_name='status') then
    alter table public.user_tasks
      add column status text not null default 'pending'
        check (status in ('pending','started','completed')),
      add column if not exists updated_at timestamptz not null default now(),
      add constraint user_tasks_owner_task unique(user_id,task_id);
    update public.user_tasks set
      status = case when completed then 'completed' else 'pending' end,
      updated_at = coalesce(completed_at,created_at,now());
    -- Preserve compatibility with legacy reports that read the boolean.
    create function public.sync_legacy_completion() returns trigger
    language plpgsql set search_path = '' as $body$
    begin
      new.completed := new.status = 'completed';
      new.completed_at := case when new.completed then coalesce(new.completed_at,now()) end;
      return new;
    end
    $body$;
    create trigger sync_legacy_completion before insert or update of status
      on public.user_tasks for each row execute function public.sync_legacy_completion();
  end if;
end
$upgrade$;
alter table public.user_tasks enable row level security;
revoke all on public.user_tasks from public, anon, authenticated;
grant select,insert,update,delete on public.user_tasks to authenticated;
create policy task_owner_guard on public.user_tasks as restrictive for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_tasks on public.user_tasks for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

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
create function public.guide_session_ok() returns boolean language sql stable
security definer set search_path = '' as $$
  select exists (select 1 from auth.users where id = auth.uid()) and
    (coalesce(auth.jwt()->>'aal','') = 'aal2' or not exists (
      select 1 from auth.mfa_factors where user_id = auth.uid() and status = 'verified'
    ));
$$;
revoke all on function public.guide_session_ok() from public,anon;
grant execute on function public.guide_session_ok() to authenticated;
create policy profile_session on public.profiles as restrictive to authenticated using ((select public.guide_session_ok()));
create policy task_session on public.user_tasks as restrictive to authenticated using ((select public.guide_session_ok()));
create policy feedback_session on public.feedback as restrictive to authenticated using ((select public.guide_session_ok()));

-- Only the caller's account can be removed. Require a recent password login.
create function public.delete_my_account() returns void language plpgsql
security definer set search_path = '' as $$
begin
  if not public.guide_session_ok() or not exists (
    select 1 from jsonb_array_elements(auth.jwt()->'amr') a
    where a->>'method' = 'password' and (a->>'timestamp')::bigint > extract(epoch from now()) - 300
  ) then raise exception 'Sign in again before deleting your account'; end if;
  -- Legacy task tables may lack an ON DELETE CASCADE foreign key.
  delete from public.user_tasks where user_id=auth.uid();
  delete from public.profiles where id=auth.uid();
  delete from auth.users where id=auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.delete_my_account() to authenticated;
commit;
