"use client";
import { useLanguage } from "@/app/context/LanguageContext";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function Feedback() {
  const { ui } = useLanguage();
  const [message, setMessage] = useState("");
  const [action, setAction] = useState<"/login" | "/verify" | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <main className="panel">
      <h1>{ui("Feedback")}</h1>
      <p>
        {ui(
          "Sign in to send feedback to project reviewers. Leave out personal information. Chat messages are never attached automatically.",
        )}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = new FormData(form);
          const text = String(fields.get("message")).trim();
          setMessage("");
          setAction(null);
          if (!text) {
            setMessage("Enter a feedback message.");
            return;
          }
          setBusy(true);
          try {
            const db = createClient();
            const { data, error: sessionError } = await db.auth.getSession();
            if (sessionError) throw sessionError;
            if (!data.session) {
              setAction("/login");
              setMessage("Sign in to send feedback.");
              return;
            }
            const { error, status } = await db
              .from("feedback")
              .insert({ topic: fields.get("topic"), message: text });
            if (error) {
              if (error.code === "PGRST205" || error.code === "42P01") {
                setMessage("Feedback is unavailable. Please contact the site administrator.");
              } else if (status === 401) {
                setAction("/login");
                setMessage("Sign in to send feedback.");
              } else if (status === 403) {
                const { data: assurance } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
                if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
                  setAction("/verify");
                  setMessage("Complete two-step verification to send feedback.");
                } else {
                  setMessage("Feedback is unavailable. Please contact the site administrator.");
                }
              } else throw error;
              return;
            }
            setMessage("Thank you for your feedback.");
            form.reset();
          } catch {
            setMessage("Could not send feedback. Please try again later.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {ui("Topic")}
          <select name="topic">
            {["AI", "Translation", "Services", "Other"].map((topic) => (
              <option value={topic} key={topic}>
                {ui(topic)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {ui("Message")}
          <textarea rows={6} name="message" maxLength={1500} required />
        </label>
        <button disabled={busy}>{ui("Send feedback")}</button>
      </form>
      <p role="status">{ui(message)}</p>
      {action && (
        <Link href={action}>
          {ui(action === "/verify" ? "Two-step verification" : "Log in")}
        </Link>
      )}
    </main>
  );
}
