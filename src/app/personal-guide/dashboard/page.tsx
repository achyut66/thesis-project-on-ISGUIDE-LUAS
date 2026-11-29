"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { generateRecommendations, GuideTask } from "../../../lib/personalGuide";

type UserProfile = {
  userType: string;
  arrivalStatus: string;
  registration: {
    personalId?: string;
    address?: string;
    bank?: string;
  };
  interests: string[];
};

const STORAGE_KEY = "finguide_completedTasks";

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
  "long-term": "Living in Finland for more than 6 months",
};

export default function PersonalDashboard() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const userType = localStorage.getItem("finguide_userType");
      const arrivalStatus = localStorage.getItem("finguide_arrivalStatus");
      const registrationData = localStorage.getItem("finguide_registration");
      const interestsData = localStorage.getItem("finguide_interests");

      if (!userType || !arrivalStatus || !registrationData || !interestsData) {
        router.replace("/personal-guide");
        return;
      }

      const parsedRegistration = JSON.parse(registrationData);
      const parsedInterests = JSON.parse(interestsData);

      if (
        typeof parsedRegistration !== "object" ||
        parsedRegistration === null ||
        !Array.isArray(parsedInterests)
      ) {
        router.replace("/personal-guide");
        return;
      }

      const savedCompleted = localStorage.getItem(STORAGE_KEY);

      setCompletedTasks(savedCompleted ? JSON.parse(savedCompleted) : []);

      setProfile({
        userType,
        arrivalStatus,
        registration: parsedRegistration,
        interests: parsedInterests,
      });
    } catch (error) {
      console.error("Could not load FinGuide profile:", error);
      router.replace("/personal-guide");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const recommendations = useMemo(() => {
    if (!profile) return [];

    return generateRecommendations(profile);
  }, [profile]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks((previous) => {
      const updated = previous.includes(taskId)
        ? previous.filter((id) => id !== taskId)
        : [...previous, taskId];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      return updated;
    });
  };

  const completedCount = recommendations.filter((task) =>
    completedTasks.includes(task.id),
  ).length;

  const progress =
    recommendations.length > 0
      ? Math.round((completedCount / recommendations.length) * 100)
      : 0;

  const handleStartAgain = () => {
    const confirmed = window.confirm(
      "Are you sure you want to restart your questionnaire? Your current profile and completed tasks will be cleared.",
    );

    if (!confirmed) return;

    [
      "finguide_userType",
      "finguide_arrivalStatus",
      "finguide_registration",
      "finguide_interests",
      STORAGE_KEY,
    ].forEach((key) => localStorage.removeItem(key));

    router.push("/personal-guide");
  };

  if (loading || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-green-50">
        <p className="text-green-700 font-medium">
          Preparing your personal FinGuide...
        </p>
      </main>
    );
  }

  const groupedTasks = recommendations.reduce<Record<string, GuideTask[]>>(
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
                FinGuide Personal Dashboard
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Your Finland Journey 🌱
              </h1>

              <p className="mt-3 max-w-xl text-green-50">
                Welcome! We have prepared a list of recommendations based on
                your situation and the areas where you need help.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-white/30 bg-white/10">
              <span className="text-3xl font-bold">{progress}%</span>
              <span className="text-xs text-green-50">Completed</span>
            </div>
          </div>
        </section>

        {/* Profile summary */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Your situation</p>
            <h3 className="mt-2 font-bold text-gray-900">
              {userTypeLabels[profile.userType] || "Other"}
            </h3>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Arrival status</p>
            <h3 className="mt-2 font-bold text-gray-900">
              {arrivalLabels[profile.arrivalStatus] || "Not specified"}
            </h3>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Your recommendations</p>
            <h3 className="mt-2 font-bold text-gray-900">
              {recommendations.length} suggested tasks
            </h3>
          </div>
        </section>

        {/* Progress section */}
        <section className="mb-9 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Your progress</h2>

              <p className="mt-1 text-sm text-gray-500">
                {completedCount} of {recommendations.length} tasks completed
              </p>
            </div>

            <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
              {progress}% completed
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-green-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {progress === 100 && (
            <p className="mt-4 text-sm font-medium text-green-700">
              🎉 Great work! You have completed all your suggested tasks.
            </p>
          )}
        </section>

        {/* Recommendations */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Your personalised recommendations
            </h2>

            <p className="mt-2 text-gray-500">
              Here are some suggested next steps based on your answers. You can
              update your progress whenever you like.
            </p>
          </div>

          <div className="space-y-8">
            {Object.entries(groupedTasks).map(([category, tasks]) => (
              <div key={category}>
                <h3 className="mb-4 text-lg font-bold text-gray-800">
                  {category}
                </h3>

                <div className="grid gap-4 lg:grid-cols-2">
                  {tasks.map((task) => {
                    const isCompleted = completedTasks.includes(task.id);

                    return (
                      <article
                        key={task.id}
                        className={`rounded-2xl border bg-white p-6 shadow-sm transition ${
                          isCompleted
                            ? "border-green-200 bg-green-50/40"
                            : "border-gray-100 hover:border-green-200 hover:shadow-md"
                        }`}
                      >
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                            {task.category}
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
                            {task.priority} priority
                          </span>
                        </div>

                        <h4
                          className={`text-lg font-bold ${
                            isCompleted ? "text-green-800" : "text-gray-900"
                          }`}
                        >
                          {isCompleted && "✓ "}
                          {task.title}
                        </h4>

                        <p className="mt-2 text-sm leading-relaxed text-gray-500">
                          {task.description}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          {task.url && (
                            <a
                              href={task.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                              {task.actionLabel} ↗
                            </a>
                          )}

                          {!task.url && (
                            <button
                              type="button"
                              onClick={() => router.push("/services")}
                              className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                              {task.actionLabel} →
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                              isCompleted
                                ? "border-green-300 text-green-700 hover:bg-green-100"
                                : "border-gray-200 text-gray-600 hover:border-green-400 hover:text-green-700"
                            }`}
                          >
                            {isCompleted
                              ? "Mark as incomplete"
                              : "Mark as completed"}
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

        {/* Chatbot section */}
        <section className="mt-10 rounded-3xl border border-green-100 bg-green-50 p-7 text-center sm:p-9">
          <div className="mb-3 text-3xl">💬</div>

          <h2 className="text-xl font-bold text-gray-900">Need more help?</h2>

          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-600">
            Ask the FinGuide AI assistant about Finnish services, registrations
            or your recommended next steps.
          </p>

          <p className="mt-4 text-sm font-medium text-green-700">
            Open the chat assistant to get more guidance.
          </p>
        </section>

        {/* Footer actions */}
        <div className="mt-8 flex flex-wrap justify-between gap-4">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-white"
          >
            ← Back to Homepage
          </button>

          <button
            type="button"
            onClick={handleStartAgain}
            className="rounded-full border border-red-200 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Restart Questionnaire
          </button>
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-gray-400">
          FinGuide provides general guidance and is not an official Finnish
          government service. Always verify requirements and eligibility with
          the relevant authority.
        </p>
      </div>
    </main>
  );
}
