"use client";
import { useLanguage } from "@/app/context/LanguageContext";

import { clearDraft, guideOwner } from "@/lib/saveUserProfile";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const userTypes = [
  {
    id: "student",
    title: "International Student",
    description: "I came to Finland to study.",
    icon: "🎓",
  },
  {
    id: "employee",
    title: "Employee",
    description: "I am working or planning to work in Finland.",
    icon: "💼",
  },
  {
    id: "job-seeker",
    title: "Job Seeker",
    description: "I am looking for employment opportunities.",
    icon: "🔎",
  },
  {
    id: "family",
    title: "Family Member",
    description: "I moved to Finland to join my family.",
    icon: "👨‍👩‍👧",
  },
  {
    id: "other",
    title: "Other",
    description: "My situation is different.",
    icon: "🌍",
  },
];

export default function PersonalGuidePage() {
  const { ui } = useLanguage();
  const router = useRouter();
  const [selectedType, setSelectedType] = useState("");

  useEffect(() => {
    let active = true;
    guideOwner()
      .then((owner) => {
        if (!active || sessionStorage.getItem("finguide_owner") !== owner)
          return;
        const value = sessionStorage.getItem("finguide_userType");
        if (value) setSelectedType(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleNext = async () => {
    if (!selectedType) return;

    try {
      const owner = await guideOwner();
      if (sessionStorage.getItem("finguide_owner") !== owner) clearDraft();
      sessionStorage.setItem("finguide_owner", owner);
    } catch {
      window.alert(ui("Unable to check your session. Please try again."));
      return;
    }

    sessionStorage.setItem("finguide_userType", selectedType);
    router.push("/personal-guide/arrival");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-3xl">
            🌱
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
            {" "}
            {ui("FinGuide Personal Assistant")}{" "}
          </p>

          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            {" "}
            {ui("Your journey in Finland starts here")}{" "}
          </h1>

          <p className="mx-auto max-w-xl text-gray-600">
            {" "}
            {ui(
              "Tell us a little about yourself. We will create a personalised guide to help you understand the services, registrations and opportunities relevant to your situation in Finland.",
            )}{" "}
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-gray-500">
            <span>{ui("Getting to know you")}</span>
            <span>{ui("Step 1 of 4")}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-1/4 rounded-full bg-green-600" />
          </div>
        </div>

        {/* Question */}
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-9">
          <h2 className="mb-2 text-xl font-bold text-gray-900 sm:text-2xl">
            {" "}
            {ui("What best describes your situation?")}{" "}
          </h2>

          <p className="mb-7 text-sm text-gray-500">
            {" "}
            {ui(
              "Choose the option that best matches your current situation.",
            )}{" "}
          </p>

          <div className="space-y-3">
            {userTypes.map((type) => {
              const isSelected = selectedType === type.id;

              return (
                <button
                  key={type.id}
                  aria-pressed={isSelected}
                  type="button"
                  onClick={() => setSelectedType(type.id)}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-green-600 bg-green-50 ring-2 ring-green-100"
                      : "border-gray-200 hover:border-green-400 hover:bg-green-50/50"
                  }`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-2xl">
                    {type.icon}
                  </span>

                  <span className="flex-1">
                    <span className="block font-semibold text-gray-900">
                      {ui(type.title)}
                    </span>
                    <span className="mt-1 block text-sm text-gray-500">
                      {ui(type.description)}
                    </span>
                  </span>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {isSelected && <span className="text-xs">✓</span>}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Next Button */}
          <div className="mt-9 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              disabled={!selectedType}
              className="rounded-full bg-green-600 px-8 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {" "}
              {ui("Next →")}{" "}
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          {" "}
          {ui("Your answers help us provide more relevant guidance.")}{" "}
        </p>
      </div>
    </main>
  );
}
