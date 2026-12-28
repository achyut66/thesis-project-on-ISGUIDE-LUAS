// Opt-in hosted check. Request zero rows and never use a privileged key.
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
nextEnv.loadEnvConfig(process.cwd());
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
for (const [table, columns] of [
  ["profiles", "id,user_type,arrival_status,personal_id_status,address_status,bank_status,interests,updated_at"],
  ["profiles", "planner"],
  ["user_tasks", "user_id,task_id"],
  ["user_tasks", "status"],
  ["user_tasks", "updated_at"],
  ["feedback", "id,user_id,topic,message,resolved,created_at"],
]) {
  const { error } = await db.from(table).select(columns).limit(0);
  console.log(table, columns, error ? error.code + " " + error.message : "OK");
  if (error) process.exitCode = 1;
}
