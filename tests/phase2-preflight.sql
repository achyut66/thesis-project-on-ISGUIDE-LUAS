-- Read-only checks for the Supabase SQL Editor. No user records are returned.
begin transaction read only;
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name in ('profiles','user_tasks','feedback')
order by table_name, ordinal_position;

select tablename, policyname, permissive, cmd
from pg_policies
where schemaname = 'public' and tablename in ('profiles','user_tasks','feedback')
order by tablename, policyname;

select conrelid::regclass as relation, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid in (to_regclass('public.profiles'), to_regclass('public.user_tasks'),
                   to_regclass('public.feedback'));

select count(*) as duplicate_task_groups
from (select user_id, task_id from public.user_tasks
      group by user_id, task_id having count(*) > 1) as duplicates;

select to_regclass('public.feedback') as feedback_table,
       to_regprocedure('public.guide_session_ok()') as session_check,
       to_regprocedure('public.delete_my_account()') as account_function,
       to_regclass('supabase_migrations.schema_migrations') as migration_history;
-- If migration_history exists, check the deployed versions separately with
-- select version from supabase_migrations.schema_migrations order by version;
rollback;
