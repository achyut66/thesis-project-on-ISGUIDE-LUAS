"use client";
import { useLanguage } from "@/app/context/LanguageContext";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function Feedback() {
  const { ui } = useLanguage();
  const [message, setMessage] = useState("");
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
          if (!text) return;
          setBusy(true);
          try {
            const { error } = await createClient()
              .from("feedback")
              .insert({ topic: fields.get("topic"), message: text });
            if (error) throw error;
            setMessage("Thank you for your feedback.");
            form.reset();
          } catch {
            setMessage(
              "Unable to submit. Check that you are signed in and try again.",
            );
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
      <Link href="/login">{ui("Log in")}</Link>
    </main>
  );
}
