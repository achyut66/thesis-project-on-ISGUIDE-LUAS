"use client";
import { useEffect, useState } from "react";
import TwoFactor from "../components/ui/TwoFactor";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { clearDraft, progressKey } from "@/lib/saveUserProfile";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../context/LanguageContext";

export default function Profile() {
  const [user, setUser] = useState<User>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { ui, language } = useLanguage();
  const client = createClient();
  useEffect(() => {
    client.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) location.replace("/login");
      else setUser(data.user);
    });
  }, [client]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      setMessage("Done");
    } catch {
      setMessage(
        "Could not complete the request. Check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!user) return <main className="panel">{ui("Loading…")}</main>;
  const { id, email, user_metadata: meta } = user;

  async function download() {
    const [profile, tasks, feedback] = await Promise.all([
      client.from("profiles").select("*").eq("id", id).maybeSingle(),
      client.from("user_tasks").select("*").eq("user_id", id),
      client.from("feedback").select("*").eq("user_id", id),
    ]);
    if (
      profile.error ||
      (tasks.error && tasks.error.code !== "PGRST205") ||
      (feedback.error && feedback.error.code !== "PGRST205")
    )
      throw Error();
    const data = {
      id,
      email,
      name: meta.full_name,
      language: meta.language,
      saved: meta.saved,
      profile: profile.data,
      tasks: tasks.data ?? [],
      localPlanner: JSON.parse(
        localStorage.getItem("finguide:planner:v1:" + id) ?? "null",
      ),
      localTasks: JSON.parse(localStorage.getItem(progressKey(id)) ?? "null"),
      feedback: feedback.data ?? [],
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    link.download = "finguide.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <main className="panel">
      <Link href="/personal-guide/dashboard">{ui("My guide")}</Link>
      <h1>{ui("Account settings")}</h1>
      <p>{email}</p>
      <p role="status">{ui(message)}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const password = String(new FormData(form).get("password"));
          void run(async () => {
            const { error } = await client.auth.updateUser({ password });
            if (error) throw error;
            form.reset();
          });
        }}
      >
        <label>
          {ui("New password")}
          <input
            required
            minLength={8}
            type="password"
            name="password"
            autoComplete="new-password"
          />
        </label>
        <button disabled={busy}>{ui("Change password")}</button>
      </form>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const full_name = String(
            new FormData(e.currentTarget).get("name"),
          ).trim();
          void run(async () => {
            if (!full_name) throw Error();
            const { data, error } = await client.auth.updateUser({
              data: { full_name, language },
            });
            if (error) throw error;
            setUser(data.user);
          });
        }}
      >
        <label>
          {ui("Full name")}
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={
              typeof meta.full_name === "string" ? meta.full_name : ""
            }
          />
        </label>
        <button disabled={busy}>{ui("Save name and current language")}</button>
      </form>
      <button disabled={busy} onClick={() => run(download)}>
        {ui("Download my data")}
      </button>
      <TwoFactor />
      <h2>{ui("Delete account")}</h2>
      <p>
        {ui(
          "Sign in with your password within five minutes before deleting. Your profile, tasks and feedback will be permanently removed.",
        )}
      </p>
      <button
        className="danger"
        disabled={busy}
        onClick={() => {
          if (!confirm(ui("Permanently delete your account and data?"))) return;
          void run(async () => {
            const { error } = await client.rpc("delete_my_account");
            if (error) throw error;
            localStorage.removeItem(progressKey(id));
            localStorage.removeItem("finguide:planner:v1:" + id);
            clearDraft();
            await client.auth.signOut({ scope: "local" });
            location.replace("/");
          });
        }}
      >
        {ui("Delete account")}
      </button>
      {user.app_metadata.finguide_role === "reviewer" && (
        <Link href="/admin">{ui("Review feedback")}</Link>
      )}
    </main>
  );
}
