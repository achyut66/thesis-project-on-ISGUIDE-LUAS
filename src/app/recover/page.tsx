"use client";
import { useLanguage } from "@/app/context/LanguageContext";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function Recover() {
  const { ui } = useLanguage();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="panel">
      <h1>{ui("Account recovery")}</h1>
      <p>{ui("Open the email link in this browser.")}</p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const email = String(
            new FormData(event.currentTarget).get("email"),
          ).trim();
          const resend =
            (event.nativeEvent as SubmitEvent).submitter?.id === "resend";
          const url = location.origin + "/auth/callback";
          const { auth } = createClient();
          setBusy(true);
          try {
            const { error } = resend
              ? await auth.resend({
                  type: "signup",
                  email,
                  options: { emailRedirectTo: url },
                })
              : await auth.resetPasswordForEmail(email, {
                  redirectTo: url + "?next=/profile",
                });
            setMessage(
              error
                ? "Unable to send email. Please try again later."
                : "Check your inbox if the account is eligible.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {ui("Email")}
          <input required type="email" name="email" autoComplete="email" />
        </label>
        <button disabled={busy}>{ui("Send password reset link")}</button>
        <button disabled={busy} id="resend">
          {ui("Resend verification email")}
        </button>
      </form>
      <p role="status">{ui(message)}</p>
      <Link href="/login">{ui("Log in")}</Link>
    </main>
  );
}
