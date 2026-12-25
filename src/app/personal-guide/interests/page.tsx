"use client";
import { useLanguage } from "@/app/context/LanguageContext";

import { saveUserProfile, guideOwner } from "@/lib/saveUserProfile";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const interests = [
  {
    id: "immigration",
    title: "Immigration & Registration",
    description:
      "Residence permits, DVV registration and personal identity codes.",
    icon: "🛂",
  },
  {
    id: "employment",
    title: "Employment & Taxation",
    description: "Finding jobs, employment rights and tax cards.",
    icon: "💼",
  },
  {
    id: "healthcare",
    title: "Healthcare & Social Security",
    description: "Healthcare services, Kela and student healthcare.",
    icon: "🏥",
  },
  {
    id: "education",
    title: "Education & Integration",
    description: "Studying, Finnish language learning and integration.",
    icon: "🎓",
  },
  {
    id: "housing",
    title: "Housing & Everyday Life",
    description: "Finding accommodation, transportation and daily services.",
    icon: "🏠",
  },
  {
    id: "general",
    title: "General Information",
    description:
      "Understanding Finnish society and everyday practical matters.",
    icon: "🌍",
  },
];

export default function InterestsPage() {
  const { ui } = useLanguage();
  const router = useRouter();

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const handleInterest = (id: string) => {
    setSelectedInterests((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    guideOwner()
      .then((owner) => {
        if (!active || sessionStorage.getItem("finguide_owner") !== owner)
          return;
        const value = sessionStorage.getItem("finguide_interests");
        if (value) setSelectedInterests(JSON.parse(value));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleNext = async () => {
    if (saving || !selectedInterests.length) return;
    setSaving(true);
    setError("");
    try {
      await saveUserProfile(selectedInterests);
      window.location.replace("/personal-guide/dashboard");
    } catch (err) {
      console.error("Guide save failed", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your guide. Please try again.",
      );
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-3xl">
            🎯
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
            {" "}
            {ui("FinGuide Personal Assistant")}{" "}
          </p>

          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            {" "}
            {ui("What would you like help with?")}{" "}
          </h1>

          <p className="mx-auto max-w-xl text-gray-600">
            {" "}
            {ui(
              "Select the areas where you need guidance. You can choose multiple options so we can create recommendations relevant to your situation.",
            )}{" "}
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-gray-500">
            <span>{ui("Your interests")}</span>
            <span>{ui("Step 4 of 4")}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-full rounded-full bg-green-600" />
          </div>
        </div>

        {/* Interests */}
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-9">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {" "}
              {ui("Select your interests")}{" "}
            </h2>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              {selectedInterests.length} {ui("selected")}{" "}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {interests.map((interest) => {
              const isSelected = selectedInterests.includes(interest.id);

              return (
                <button
                  key={interest.id}
                  aria-pressed={isSelected}
                  type="button"
                  onClick={() => handleInterest(interest.id)}
                  className={`relative rounded-2xl border p-5 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-green-600 bg-green-50 ring-2 ring-green-100"
                      : "border-gray-200 hover:border-green-400 hover:bg-green-50/50"
                  }`}
                >
                  {/* Selection indicator */}
                  <span
                    className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded border ${
                      isSelected
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {isSelected && <span className="text-xs">✓</span>}
                  </span>

                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
                    {interest.icon}
                  </span>

                  <h3 className="mb-2 pr-5 font-semibold text-gray-900">
                    {ui(interest.title)}
                  </h3>

                  <p className="text-sm leading-relaxed text-gray-500">
                    {ui(interest.description)}
                  </p>
                </button>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="mt-4 text-red-700">
              {ui(error)}
            </p>
          )}
          <div className="mt-9 flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push("/personal-guide/registration")}
              className="rounded-full border border-gray-300 px-7 py-3.5 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              {" "}
              {ui("← Back")}{" "}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={saving || selectedInterests.length === 0}
              className="rounded-full bg-green-600 px-8 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? ui("Saving…") : ui("Generate My Guide →")}
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          {" "}
          {ui(
            "You can explore other service categories whenever you need them.",
          )}{" "}
        </p>
      </div>
    </main>
  );
}
