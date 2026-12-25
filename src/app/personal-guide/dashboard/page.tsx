"use client";
import Tools from "./Tools";
import Planner from "./Planner";
import { useLanguage } from "@/app/context/LanguageContext";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { generateRecommendations, GuideTask } from "../../../lib/personalGuide";

import type { UserProfile } from "@/lib/personalGuide";
import Reminder from "../../components/ui/Reminder";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { readProgress, setTask, type Progress, type Status } from "@/lib/tasks";
import {
  editDraft,
  guideOwner,
  loadUserProfile,
  progressKey,
} from "@/lib/saveUserProfile";

const taskPath: Record<string, string> = {
  "prepare-arrival": "/services/immigration-and-registration",
  "bank-account": "/services/housing-and-everyday-life",
  "employment-guidance": "/services/employment-and-taxation",
  education: "/services/education-and-integration",
  "student-services": "/services/education-and-integration",
  housing: "/services/housing-and-everyday-life",
  "general-information": "/services/general-information",
};

const userTypeLabels: Record<string, string> = {
  student: "International Student",
  employee: "Employee",
  "job-seeker": "Job Seeker",
  family: "Family Member",
  other: "Other",
};

const arrivalLabels: Record<string, string> = {
  "not-arrived": "Preparing to move to Finland",
  "recently-arrived": "Recently arrived",
  "long-term": "Living in Finland for at least 6 months",
};

export default function PersonalDashboard() {
  const { ui } = useLanguage();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [states, setStates] = useState<Progress>({});
  const [filter, setFilter] = useState("All tasks");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [synced, setSynced] = useState(false);
  const [name, setName] = useState("");
  const completedTasks = Object.keys(states).filter(
    (id) => states[id] === "completed",
  );
  const [loading, setLoading] = useState(true);

  const [account, setAccount] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const owner = await guideOwner();
      const saved = await loadUserProfile(owner);
      if (cancelled) return;
      if (!saved) {
        router.replace("/personal-guide");
        return;
      }
      const { tasks, synced } = await readProgress(owner);
      const { data } = await createClient().auth.getSession();
      if (cancelled || (data.session?.user.id ?? "guest") !== owner) return;
      const fullName = data.session?.user.user_metadata.full_name;
      setName(typeof fullName === "string" ? fullName : "");
      setAccount(owner);
      setStates(tasks);
      setSynced(synced);
      setProfile(saved);
      setLoading(false);
    }
    load().catch((error) => {
      console.error("Guide load failed", error);
      if (!cancelled) setLoadFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const recommendations = useMemo(() => {
    if (!profile) return [];

    return generateRecommendations(profile);
  }, [profile]);

  const updateTask = async (id: string, status: Status) => {
    setBusy(true);
    setFailed(false);
    try {
      const updated = { ...states, [id]: status };
      if (synced) await setTask(account, id, status);
      else localStorage.setItem(progressKey(account), JSON.stringify(updated));
      setStates(updated);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const completedCount = recommendations.filter((task) =>
    completedTasks.includes(task.id),
  ).length;

  const progress =
    recommendations.length > 0
      ? Math.round((completedCount / recommendations.length) * 100)
      : 0;

  if (loadFailed) {
    return (
      <main className="p-12 text-center">
        <p role="alert">{ui("Could not load your saved guide.")}</p>
        <button className="underline" onClick={() => window.location.reload()}>
          {ui("Try again")}
        </button>
      </main>
    );
  }

  if (loading || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-green-50">
        <p className="text-green-700 font-medium">
          {" "}
          {ui("Preparing your personal FinGuide...")}{" "}
        </p>
      </main>
    );
  }

  const visible = recommendations.filter(
    (task) =>
      (!categoryFilter || task.category === categoryFilter) &&
      (filter === "All tasks" ||
        filter === task.priority ||
        filter === (states[task.id] || "pending")),
  );
  const groupedTasks = visible.reduce<Record<string, GuideTask[]>>(
    (groups, task) => {
      if (!groups[task.category]) {
        groups[task.category] = [];
      }

      groups[task.category].push(task);

      return groups;
    },
    {},
  );

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        {/* Welcome */}
        <section className="mb-8 rounded-3xl bg-gradient-to-r from-green-700 to-emerald-600 p-7 text-white shadow-lg sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-100">
                {" "}
                {ui("FinGuide Personal Dashboard")}{" "}
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                {" "}
                {ui("Your Finland Journey 🌱")}{" "}
                {name && <span className="block text-xl mt-3">{name}</span>}
              </h1>

              <p className="mt-3 max-w-xl text-green-50">
                {" "}
                {ui(
                  "Welcome! We have prepared a list of recommendations based on your situation and the areas where you need help.",
                )}{" "}
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-white/30 bg-white/10">
              <span className="text-3xl font-bold">{progress}%</span>
              <span className="text-xs text-green-50">{ui("Completed")}</span>
            </div>
          </div>
        </section>

        <nav className="actions mb-6" aria-label={ui("Guide")}>
          {account !== "guest" && (
            <Link href="/profile">{ui("Account settings")}</Link>
          )}
          <button
            onClick={() => {
              editDraft(account, profile);
              router.push("/personal-guide");
            }}
          >
            {ui("Edit answers")}
          </button>
          {account !== "guest" && (
            <Link href="/services#saved">{ui("Saved services")}</Link>
          )}
          <button onClick={() => window.print()}>
            {ui("Print / Save PDF")}
          </button>
          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("finguide:open-chat"))
            }
          >
            {ui("Ask AI")}
          </button>
        </nav>
        {!synced && (
          <p className="mb-5 text-amber-900" role="status">
            {ui("Task progress is saved only on this device.")}
          </p>
        )}
        {/* Profile summary */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{ui("Your situation")}</p>
            <h3 className="mt-2 font-bold text-gray-900">
              {ui(userTypeLabels[profile.userType] || "Other")}
            </h3>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{ui("Arrival status")}</p>
            <h3 className="mt-2 font-bold text-gray-900">
              {ui(arrivalLabels[profile.arrivalStatus] || "Not specified")}
            </h3>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              {ui("Your recommendations")}
            </p>
            <h3 className="mt-2 font-bold text-gray-900">
              {recommendations.length} {ui("suggested tasks")}{" "}
            </h3>
          </div>
        </section>

        {/* Progress section */}
        <Planner
          key={account}
          owner={account}
          profile={profile}
          tasks={recommendations.filter((t) => !completedTasks.includes(t.id))}
          reveal={() => {
            setFilter("All tasks");
            setCategoryFilter("");
          }}
        />
        <Tools />

        <section className="mb-9 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {ui("Your progress")}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {completedCount} {ui("of")} {recommendations.length}{" "}
                {ui("tasks completed")}{" "}
              </p>
            </div>

            <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
              {progress}
              {ui("% completed")}{" "}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={ui("Your progress")}
            aria-valuenow={progress}
            className="h-3 overflow-hidden rounded-full bg-gray-100"
          >
            <div
              className="h-full rounded-full bg-green-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {progress === 100 && (
            <p className="mt-4 text-sm font-medium text-green-700">
              {" "}
              {ui(
                "🎉 Great work! You have completed all your suggested tasks.",
              )}{" "}
            </p>
          )}
        </section>

        <div className="actions mb-6">
          <select
            aria-label={ui("Filter tasks")}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {[
              "All tasks",
              "High",
              "Medium",
              "Low",
              "pending",
              "started",
              "completed",
            ].map((v) => (
              <option value={v} key={v}>
                {ui(v)}
              </option>
            ))}
          </select>
          <select
            aria-label={ui("Category")}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">{ui("All categories")}</option>
            {[...new Set(recommendations.map((t) => t.category))].map((v) => (
              <option key={v} value={v}>
                {ui(v)}
              </option>
            ))}
          </select>
        </div>
        {failed && (
          <p role="alert">
            {ui("Could not save your progress. Please retry.")}
          </p>
        )}
        {!visible.length && <p role="status">{ui("No matching tasks.")}</p>}
        {/* Recommendations */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {" "}
              {ui("Your personalised recommendations")}{" "}
            </h2>

            <p className="mt-2 text-gray-500">
              {" "}
              {ui(
                "Here are some suggested next steps based on your answers. You can update your progress whenever you like.",
              )}{" "}
            </p>
          </div>

          <div className="space-y-8">
            {Object.entries(groupedTasks).map(([category, tasks]) => (
              <div key={category}>
                <h3 className="mb-4 text-lg font-bold text-gray-800">
                  {ui(category)}
                </h3>

                <div className="grid gap-4 lg:grid-cols-2">
                  {tasks.map((task) => {
                    const isCompleted = completedTasks.includes(task.id);

                    return (
                      <article
                        id={"task-" + task.id}
                        style={{ scrollMarginTop: 100 }}
                        key={task.id}
                        className={`rounded-2xl border bg-white p-6 shadow-sm transition ${
                          isCompleted
                            ? "border-green-200 bg-green-50/40"
                            : "border-gray-100 hover:border-green-200 hover:shadow-md"
                        }`}
                      >
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                            {ui(task.category)}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              task.priority === "High"
                                ? "bg-red-50 text-red-600"
                                : task.priority === "Medium"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            {ui(task.priority)} {ui("priority")}{" "}
                          </span>
                        </div>

                        <h4
                          className={`text-lg font-bold ${
                            isCompleted ? "text-green-800" : "text-gray-900"
                          }`}
                        >
                          {isCompleted && "✓ "}
                          {ui(task.title)}
                        </h4>

                        <p className="mt-2 text-sm leading-relaxed text-gray-500">
                          {ui(task.description)}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          {!isCompleted && (
                            <button
                              className="underline"
                              disabled={busy}
                              onClick={() =>
                                updateTask(
                                  task.id,
                                  states[task.id] === "started"
                                    ? "pending"
                                    : "started",
                                )
                              }
                            >
                              {states[task.id] === "started"
                                ? ui("In progress ✓")
                                : ui("Start task")}
                            </button>
                          )}
                          <button
                            className="text-green-800 underline"
                            onClick={() =>
                              window.dispatchEvent(
                                new CustomEvent("finguide:open-chat", {
                                  detail: { suggestion: ui(task.title) },
                                }),
                              )
                            }
                          >
                            {ui("Ask AI")}
                          </button>
                          {!isCompleted && <Reminder title={ui(task.title)} />}
                          {task.url && (
                            <a
                              href={task.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                              {ui(task.actionLabel)} ↗
                            </a>
                          )}

                          {!task.url && (
                            <button
                              type="button"
                              onClick={() =>
                                router.push(taskPath[task.id] ?? "/services")
                              }
                              className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                              {ui(task.actionLabel)} →
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              updateTask(
                                task.id,
                                isCompleted ? "pending" : "completed",
                              )
                            }
                            className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                              isCompleted
                                ? "border-green-300 text-green-700 hover:bg-green-100"
                                : "border-gray-200 text-gray-600 hover:border-green-400 hover:text-green-700"
                            }`}
                          >
                            {isCompleted
                              ? ui("Mark as incomplete")
                              : ui("Mark as completed")}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-8 text-center text-xs leading-relaxed text-gray-400">
          {" "}
          {ui(
            "FinGuide provides general guidance and is not an official Finnish government service. Always verify requirements and eligibility with the relevant authority.",
          )}{" "}
        </p>
      </div>
    </main>
  );
}
