"use client";
import { useEffect } from "react";
import { clearDraft } from "@/lib/saveUserProfile";
import { createClient } from "@/lib/supabase/client";

// Drop cached screens and chat content when another tab switches accounts.
export default function SessionBoundary() {
  useEffect(() => {
    let owner: string | null | undefined;
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      const current = session?.user.id ?? null;
      if (owner !== undefined && owner !== current) {
        clearDraft();
        if (owner) window.location.replace("/");
        else if (location.pathname.startsWith("/personal-guide"))
          location.reload();
      }
      if (
        session?.user.factors?.some((f) => f.status === "verified") &&
        location.pathname !== "/verify"
      ) {
        const recover = location.pathname === "/profile";
        // Auth callbacks run under the client lock, so query assurance after they return.
        setTimeout(async () => {
          const { data } =
            await createClient().auth.mfa.getAuthenticatorAssuranceLevel();
          if (data?.currentLevel === "aal1" && data.nextLevel === "aal2") {
            location.replace(recover ? "/verify?profile" : "/verify");
          }
        }, 0);
      }
      if (
        session?.user.id &&
        owner === undefined &&
        location.pathname === "/personal-guide/dashboard"
      ) {
        const lang = session.user.user_metadata.language;
        if (
          ["en", "fi", "sv", "ne"].includes(lang) &&
          !localStorage.getItem("finguide-language")
        ) {
          localStorage.setItem("finguide-language", lang);
          window.dispatchEvent(new Event("finguide:language-change"));
        }
      }
      owner = current;
      if (event === "SIGNED_OUT") clearDraft();
    });
    function restored(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    window.addEventListener("pageshow", restored);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restored);
    };
  }, []);
  return null;
}
