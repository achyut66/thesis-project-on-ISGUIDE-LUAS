-- Profiles already enforce ownership and verified-session policies.
alter table public.profiles add column if not exists planner jsonb
  check (jsonb_typeof(planner) = 'object' and octet_length(planner::text) <= 16384);
