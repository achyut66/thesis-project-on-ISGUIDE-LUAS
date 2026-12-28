"use client";

import Timeline from "./Timeline";
import type { GuideTask, UserProfile } from "@/lib/personalGuide";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState, useRef } from "react";
import { useLanguage } from "@/app/context/LanguageContext";

const documents = [
  "Passport",
  "Residence permit",
  "Admission letter",
  "Employment contract",
  "Rental agreement",
  "Insurance certificate",
];
const fields = [
  "Monthly income",
  "Rent",
  "Food",
  "Transport",
  "Other expenses",
];
const input =
  "mt-1 block w-full min-w-0 rounded-xl border border-slate-300 bg-white p-2 text-base";
const card =
  "min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm";
const heading = "mb-3 text-lg font-bold text-gray-900";

function today() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

type Plan = Record<string, string>;
function isPlan(data: unknown): data is Plan {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.values(data).every((value) => typeof value === "string")
  );
}

function readPlan(key: string): Plan {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (isPlan(data)) return data;
  } catch {
    /* Storage may be disabled. */
  }
  return {};
}

// Mounted only after the dashboard resolves the current account.
export default function Planner({
  owner,
  profile,
  tasks,
  reveal,
}: {
  owner: string;
  profile: UserProfile;
  tasks: GuideTask[];
  reveal: () => void;
}) {
  const { ui, language } = useLanguage();
  const key = "finguide:planner:v1:" + owner;
  const [plan, setPlan] = useState(() => readPlan(key));
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState(today);
  useEffect(() => {
    const timer = setInterval(() => setDay(today()), 30000);
    return () => clearInterval(timer);
  }, []);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const latest = useRef(plan);
  async function sync(upload: boolean) {
    if (
      !confirm(
        ui(
          upload
            ? "Replace the account planner with this browser’s dates, reminders, checklist and budget?"
            : "Replace local planner entries with the account copy?",
        ),
      )
    )
      return;
    const snapshot = latest.current;
    setBusy(true);
    setNotice("");
    try {
      const profiles = createClient().from("profiles");
      if (upload) {
        const copy = Object.fromEntries(
          Object.entries(snapshot).filter(
            ([name]) => !name.startsWith("alerted:"),
          ),
        );
        const { error } = await profiles
          .update({ planner: copy })
          .eq("id", owner)
          .select("id")
          .single();
        if (error) throw error;
      } else {
        const { data, error } = await profiles
          .select("planner")
          .eq("id", owner)
          .single();
        if (error) throw error;
        if (data.planner == null) {
          setNotice("No saved planner found.");
          return;
        }
        if (latest.current !== snapshot) {
          setNotice("Planner changed. Try again.");
          return;
        }
        if (!isPlan(data.planner)) throw Error();
        save(data.planner);
      }
      if (latest.current === snapshot || !upload) setNotice("Planner copied.");
    } catch {
      setNotice("Account sync unavailable. Your local entries are unchanged.");
    } finally {
      setBusy(false);
    }
  }
  function update(field: string, value: string) {
    const next = { ...latest.current, [field]: value };
    if (field.startsWith("due:") && latest.current[field] !== value)
      delete next["alerted:" + field.slice(4)];
    save(next);
  }
  function save(next: Plan) {
    latest.current = next;
    setNotice("");
    setPlan(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  const days = (Date.parse(plan.arrival) - day) / 86400000;
  const count = documents.filter((name) => plan[name] === "ready").length;
  const cents = fields.map((name) => Math.round(Number(plan[name] || 0) * 100));
  const expenses = cents.slice(1).reduce((a, b) => a + b, 0);
  const balance = cents[0] - expenses;
  const money = new Intl.NumberFormat(language, {
    style: "currency",
    currency: "EUR",
  });
  return (
    <>
      <section className="mb-9 text-sm text-slate-700">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-gray-900">
            {ui("My planner")}
          </h2>
          <p role="status">
            {failed
              ? ui("Could not save your progress. Please retry.")
              : ui(
                  owner === "guest"
                    ? "Saved in this browser only"
                    : "Changes save locally. Account copies are manual.",
                )}
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className={card}>
            <h3 className={heading}>{ui("Arrival countdown")}</h3>
            <label>
              {ui("Arrival date")}
              <input
                type="date"
                className={input}
                value={plan.arrival ?? ""}
                onChange={(e) => update("arrival", e.target.value)}
              />
            </label>
            <output className="mt-5 block text-2xl font-bold text-emerald-700">
              {Number.isInteger(days) &&
                new Intl.RelativeTimeFormat(language, {
                  numeric: "auto",
                }).format(days, "day")}
            </output>
          </div>
          <div className={card}>
            <h3 className={heading}>
              {ui("Document checklist")}{" "}
              <span className="text-emerald-700">
                {count}/{documents.length}
              </span>
            </h3>
            <p className="mb-2">
              {ui("Check the documents you have ready, if applicable.")}
            </p>
            {documents.map((name) => (
              <label key={name} className="flex items-center gap-3 py-2">
                <input
                  className="size-5 accent-emerald-700"
                  type="checkbox"
                  checked={plan[name] === "ready"}
                  onChange={(e) =>
                    update(name, e.target.checked ? "ready" : "")
                  }
                />
                {ui(name)}
              </label>
            ))}
          </div>
          <div className={card}>
            <h3 className={heading}>{ui("Monthly budget")} (€)</h3>
            <div className="grid grid-cols-2 gap-3">
              {fields.map((name, i) => (
                <label
                  className={i === 0 ? "col-span-2" : "min-w-0"}
                  key={name}
                >
                  {ui(name)}
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0"
                    className={input}
                    value={plan[name] ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d{0,9}([.,]\d{0,2})?$/.test(value))
                        update(
                          name,
                          value.replace(",", ".").replace(/^\./, "0."),
                        );
                    }}
                  />
                </label>
              ))}
            </div>
            <div
              aria-live="polite"
              className="mt-4 border-t border-slate-200 pt-3 break-words"
            >
              <p>
                {ui("Expenses")} {money.format(expenses / 100)}
              </p>
              <p
                className={
                  balance < 0
                    ? "font-bold text-red-700"
                    : "font-bold text-emerald-700"
                }
              >
                {ui("Balance")} {money.format(balance / 100)}
              </p>
            </div>
          </div>
        </div>
        {owner !== "guest" && (
          <div className="mt-4 flex flex-wrap gap-4 text-emerald-900">
            <button
              disabled={busy}
              className="font-semibold underline"
              onClick={() => sync(true)}
            >
              {ui("Save planner to account")}
            </button>
            <button
              disabled={busy}
              className="font-semibold underline"
              onClick={() => sync(false)}
            >
              {ui("Load account planner")}
            </button>
            <span role="status">
              {busy ? ui("Loading…") : notice && ui(notice)}
            </span>
          </div>
        )}
      </section>
      <Timeline
        tasks={tasks}
        profile={profile}
        plan={plan}
        update={update}
        reveal={reveal}
      />
    </>
  );
}
