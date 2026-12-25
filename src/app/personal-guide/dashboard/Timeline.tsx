"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/app/context/LanguageContext";
import type { GuideTask, UserProfile } from "@/lib/personalGuide";
import { draftChat } from "./Tools";

type Props = {
  reveal: () => void;
  tasks: GuideTask[];
  profile: UserProfile;
  plan: Record<string, string>;
  update: (name: string, value: string) => void;
};
export function stage(id: string, moving: boolean) {
  if (
    moving &&
    [
      "prepare-arrival",
      "residence-permit",
      "housing",
      "education",
      "student-services",
    ].includes(id)
  )
    return 0;
  if (
    [
      "personal-id",
      "personal-id-followup",
      "address-registration",
      "address-followup",
      "bank-account",
      "tax-card",
      "healthcare",
    ].includes(id)
  )
    return 1;
  return 2;
}

export default function Timeline({
  tasks,
  profile,
  plan,
  update,
  reveal,
}: Props) {
  const { ui } = useLanguage();
  const [now, setNow] = useState(Date.now);
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const moving = profile.arrivalStatus === "not-arrived";
  const dates = tasks.map((task) => ({
    ...task,
    due: Date.parse(plan["due:" + task.id]),
  }));
  const upcoming = dates
    .filter((t) => t.due <= now + 86400000)
    .sort((a, b) => a.due - b.due);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    for (const { id, title, due } of dates) {
      if (!(due <= now)) continue;
      const field = "alerted:" + id;
      if (plan[field] === String(due)) continue;
      try {
        new Notification("FinGuide", { body: ui(title), tag: id });
        update(field, String(due));
      } catch {
        setTimeout(() => {
          setEnabled(false);
          setBlocked(true);
        }, 0);
      }
      break;
    }
  }, [dates, enabled, now, plan, ui, update]);
  return (
    <section className="mb-8 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{ui("My timeline")}</h2>
        {!!tasks.length && (
          <button
            className="font-semibold text-emerald-800 underline"
            onClick={() =>
              draftChat(
                "Suggest my next three steps in my selected interface language. Explain the order. My situation: " +
                  profile.userType +
                  ", " +
                  profile.arrivalStatus +
                  ". Unfinished tasks: " +
                  tasks.map((t) => t.title).join("; "),
              )
            }
          >
            {ui("Plan my next steps with AI")}
          </button>
        )}
      </div>
      <p className="my-3 text-sm text-slate-600">
        {ui(
          "Suggested order only. Choose your own reminder times. Browser alerts work while this dashboard stays open.",
        )}
      </p>
      {tasks.length === 0 ? (
        <p>{ui("All tasks completed")}</p>
      ) : (
        <>
          <button
            className="mb-3 text-sm font-bold text-emerald-800 underline"
            onClick={async () => {
              if (enabled) {
                setEnabled(false);
                return;
              }
              try {
                const allowed =
                  "Notification" in window &&
                  (await Notification.requestPermission()) === "granted";
                setEnabled(allowed);
                setBlocked(!allowed);
              } catch {
                setBlocked(true);
              }
            }}
          >
            {ui(enabled ? "Disable alerts" : "Enable browser alerts")}
          </button>
          {blocked && (
            <p role="status">
              {ui("Alerts unavailable. Use Calendar reminder instead.")}
            </p>
          )}
          <div aria-live="polite">
            {upcoming.map((t) => (
              <p
                key={t.id}
                className="mb-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-950"
              >
                <strong>
                  {ui(t.due <= now ? "Due now or overdue" : "Within 24 hours")}{" "}
                  ·{" "}
                </strong>
                {ui(t.title)}
              </p>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {["Before arrival", "First steps in Finland", "Settling in"].map(
              (label, i) => {
                const items = dates.filter((t) => stage(t.id, moving) === i);
                if (!items.length) return null;
                return (
                  <div
                    key={label}
                    className="min-w-0 rounded-xl bg-emerald-50/60 p-4"
                  >
                    <h3 className="font-bold text-emerald-900">{ui(label)}</h3>
                    {items.map((t) => (
                      <div
                        key={t.id}
                        className="mt-3 border-t border-emerald-100 pt-3 text-sm"
                      >
                        <a
                          className="font-medium underline"
                          href={"#task-" + t.id}
                          onClick={(e) => {
                            e.preventDefault();
                            reveal();
                            requestAnimationFrame(() =>
                              document
                                .getElementById("task-" + t.id)
                                ?.scrollIntoView(),
                            );
                          }}
                        >
                          {ui(t.title)}
                        </a>
                        <input
                          type="datetime-local"
                          className="mt-2 block w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2"
                          aria-label={
                            ui("Calendar reminder") + " " + ui(t.title)
                          }
                          value={plan["due:" + t.id] ?? ""}
                          onChange={(e) =>
                            update("due:" + t.id, e.target.value)
                          }
                        />
                      </div>
                    ))}
                  </div>
                );
              },
            )}
          </div>
        </>
      )}
    </section>
  );
}
