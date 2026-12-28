"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../../context/LanguageContext";

export default function TwoFactor({ verify = false }: { verify?: boolean }) {
  const { ui } = useLanguage();
  const { auth } = createClient();
  const [factor, setFactor] = useState("");
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    auth.mfa.listFactors().then(({ data, error }) => {
      if (error) setFailed(true);
      else if (verify && !data.totp.length) location.replace("/login");
      else setFactor(data.totp[0]?.id ?? "");
      setBusy(false);
    });
  }, [auth, verify]);
  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>{ui("Two-step verification")}</h2>
      {failed && (
        <p role="alert">{ui("Something went wrong. Please try again.")}</p>
      )}
      {!verify && !factor && (
        <button
          disabled={busy}
          onClick={() =>
            perform(async () => {
              const { data, error } = await auth.mfa.enroll({
                factorType: "totp",
                issuer: "FinGuide",
              });
              if (error) throw error;
              setFactor(data.id);
              setSecret(data.totp.secret);
            })
          }
        >
          {ui("Set up authenticator")}
        </button>
      )}
      {secret && (
        <p>
          {ui("Enter this key in your authenticator app. Keep it private.")}{" "}
          <code>{secret}</code>
        </p>
      )}
      {(verify || secret) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = String(new FormData(e.currentTarget).get("code"));
            void perform(async () => {
              const { error } = await auth.mfa.challengeAndVerify({
                factorId: factor,
                code,
              });
              if (error) throw error;
              if (verify)
                location.replace(
                  location.search === "?profile"
                    ? "/profile"
                    : "/personal-guide/dashboard",
                );
              else location.reload();
            });
          }}
        >
          <label>
            {ui("Authenticator code")}
            <input
              name="code"
              pattern="[0-9]{6}"
              autoComplete="one-time-code"
              inputMode="numeric"
              required
            />
          </label>
          <button disabled={!factor || busy}>{ui("Verify")}</button>
        </form>
      )}
      {!verify && factor && (
        <button
          disabled={busy}
          onClick={() =>
            perform(async () => {
              if (!confirm(ui("Remove authenticator?"))) return;
              const { error } = await auth.mfa.unenroll({ factorId: factor });
              if (error) throw error;
              setSecret("");
              setFactor("");
            })
          }
        >
          {ui("Remove authenticator")}
        </button>
      )}
      {verify && (
        <button
          disabled={busy}
          onClick={() => auth.signOut({ scope: "local" })}
        >
          {ui("Logout")}
        </button>
      )}
    </section>
  );
}
