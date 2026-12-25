"use client";
import { useLanguage } from "@/app/context/LanguageContext";
import Link from "next/link";
import { clearDraft, progressKey } from "@/lib/saveUserProfile";

export default function Help() {
  const { ui } = useLanguage();
  return (
    <main className="panel">
      <h1>{ui("Help and information")}</h1>
      <h2>{ui("Frequently asked questions")}</h2>
      <details>
        <summary>{ui("Can I use FinGuide without an account?")}</summary>
        <p>
          {ui(
            "Yes. Guest answers stay in this browser. Anyone using the same browser may see them.",
          )}
        </p>
        <button
          onClick={() => {
            if (
              !confirm(
                ui("Remove guest answers and progress from this browser?"),
              )
            )
              return;
            clearDraft();
            localStorage.removeItem("finguide_guest");
            localStorage.removeItem(progressKey("guest"));
            localStorage.removeItem("finguide:planner:v1:" + "guest");
            location.replace("/");
          }}
        >
          {ui("Clear guest data")}
        </button>
      </details>
      <details>
        <summary>{ui("How can I change my recommendations?")}</summary>
        <p>
          {ui(
            "Open your guide and choose Edit answers. Progress for matching tasks is retained.",
          )}
        </p>
        <Link href="/personal-guide/dashboard">{ui("My guide")}</Link>
      </details>
      <h2 id="sources">{ui("Official sources")}</h2>
      <ul className="grid gap-3">
        <li>
          <a href="https://migri.fi/en/home">{ui("Migri · Immigration")}</a>
        </li>
        <li>
          <a href="https://dvv.fi/en/individuals">{ui("DVV · Registration")}</a>
        </li>
        <li>
          <a href="https://www.kela.fi/main-page">
            {ui("Kela · Social security")}
          </a>
        </li>
        <li>
          <a href="https://www.vero.fi/en/">{ui("Vero · Taxation")}</a>
        </li>
        <li>
          <a href="https://www.suomi.fi/frontpage">
            {ui("Suomi.fi · Public services")}
          </a>
        </li>
      </ul>
      <h2 id="terms">{ui("Terms of use")}</h2>
      <p>
        {ui(
          "FinGuide is an independent research prototype. It cannot decide eligibility or submit applications. Verify requirements and deadlines with the responsible authority.",
        )}
      </p>
      <h2 id="ai">{ui("How AI works")}</h2>
      <p>
        {ui(
          "Chat sends recent messages and your selected language to the configured Ollama service. It can give incorrect or outdated answers and does not check live government pages. Avoid sharing personal details.",
        )}
      </p>
      <h2 id="privacy">{ui("Privacy")}</h2>
      <p>
        {ui(
          "Supabase manages sign-in and stores account details, guide answers and feedback. Progress is saved to your account when sync is available. Session cookies keep you signed in.",
        )}
      </p>
      <p>
        {ui(
          "Your browser stores preferences, draft answers, guest data and local progress. FinGuide keeps chat in page memory. Reload to clear it. Account settings include data export and deletion.",
        )}
      </p>
      <Link href="/profile">{ui("Account settings")}</Link>
      <h2 id="accessibility">{ui("Accessibility")}</h2>
      <p>
        {ui(
          "Use Tab to move between controls and Escape to close chat. Reduced motion follows your device settings. Please report accessibility barriers or incorrect translations.",
        )}
      </p>
      <Link href="/feedback">{ui("Send feedback")}</Link>
      {process.env.NEXT_PUBLIC_CONTACT_EMAIL && (
        <a href={"mailto:" + process.env.NEXT_PUBLIC_CONTACT_EMAIL}>
          {ui("Contact us")}
        </a>
      )}
    </main>
  );
}
