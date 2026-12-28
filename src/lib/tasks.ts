import { createClient } from "./supabase/client";
import { progressKey } from "./saveUserProfile";

export type Status = "pending" | "started" | "completed";
export type Progress = Record<string, Status>;

export async function readProgress(owner: string) {
  const key = progressKey(owner);
  let local: Progress = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (Array.isArray(saved)) {
      local = Object.fromEntries(saved.map((id) => [id, "completed"]));
    } else if (saved && typeof saved === "object") local = saved;
  } catch {
    localStorage.removeItem(key);
  }
  if (owner === "guest") return { tasks: local, synced: false };
  const db = createClient().from("user_tasks");
  const { data, error } = await db
    .select("task_id,status")
    .eq("user_id", owner);
  if (error) return { tasks: local, synced: false };
  const tasks: Progress = Object.fromEntries(
    data.map((row) => [row.task_id, row.status]),
  );
  const missing = Object.entries(local).filter(
    ([id]) => !Object.hasOwn(tasks, id),
  );
  if (missing.length) {
    const { error } = await db.upsert(
      missing.map(([task_id, status]) => ({
        user_id: owner,
        task_id,
        status,
      })),
      { ignoreDuplicates: true, onConflict: "user_id,task_id" },
    );
    if (error) return { tasks: { ...local, ...tasks }, synced: false };
  }
  localStorage.removeItem(key);
  return { tasks: { ...local, ...tasks }, synced: true };
}

export async function setTask(owner: string, task_id: string, status: Status) {
  const { error } = await createClient().from("user_tasks").upsert(
    {
      user_id: owner,
      task_id,
      status,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,task_id" },
  );
  if (error) throw error;
}
