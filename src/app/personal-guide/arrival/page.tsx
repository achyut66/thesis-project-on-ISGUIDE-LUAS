"use client";
import { useLanguage } from "@/app/context/LanguageContext";

import { guideOwner } from "@/lib/saveUserProfile";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const arrivalOptions = [
  {
    id: "not-arrived",
    title: "I haven't arrived in Finland yet",
    description: "I'm preparing to move to Finland.",
    icon: "✈️",
  },
  {
    id: "recently-arrived",
    title: "Yes, I arrived recently",
    description: "I've been in Finland for less than 6 months.",
    icon: "🧳",
  },
  {
    id: "long-term",
    title: "I've been living in Finland for a while",
    description: "I've been here for at least 6 months.",
    icon: "🏡",
  },
];

export default function ArrivalPage() {
  const { ui } = useLanguage();
  const router = useRouter();
  const [arrivalStatus, setArrivalStatus] = useState("");

  useEffect(() => {
    let active = true;
    guideOwner()
      .then((owner) => {
        if (!active || sessionStorage.getItem("finguide_owner") !== owner)
          return;
        const value = sessionStorage.getItem("finguide_arrivalStatus");
        if (value) setArrivalStatus(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleNext = () => {
    if (!arrivalStatus) return;

    sessionStorage.setItem("finguide_arrivalStatus", arrivalStatus);

    router.push("/personal-guide/registration");
  };

  const handleBack = () => {
    router.push("/personal-guide");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-3xl">
            🌍
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
            {" "}
            {ui("FinGuide Personal Assistant")}{" "}
          </p>

          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            {" "}
            {ui("Let's understand your journey")}{" "}
          </h1>

          <p className="mx-auto max-w-xl text-gray-600">
            {" "}
            {ui(
              "Your arrival situation helps us recommend the right information and next steps for your move to Finland.",
            )}{" "}
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-gray-500">
            <span>{ui("Your arrival")}</span>
            <span>{ui("Step 2 of 4")}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-2/4 rounded-full bg-green-600" />
          </div>
        </div>

        {/* Question */}
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-9">
          <h2 className="mb-2 text-xl font-bold text-gray-900 sm:text-2xl">
            {" "}
            {ui("Have you already arrived in Finland?")}{" "}
          </h2>

          <p className="mb-7 text-sm text-gray-500">
            {" "}
            {ui(
              "Select the option that best describes your current situation.",
            )}{" "}
          </p>

          <div className="space-y-3">
            {arrivalOptions.map((option) => {
              const isSelected = arrivalStatus === option.id;

              return (
                <button
                  key={option.id}
                  aria-pressed={isSelected}
                  type="button"
                  onClick={() => setArrivalStatus(option.id)}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-green-600 bg-green-50 ring-2 ring-green-100"
                      : "border-gray-200 hover:border-green-400 hover:bg-green-50/50"
                  }`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-2xl">
                    {option.icon}
                  </span>

                  <span className="flex-1">
                    <span className="block font-semibold text-gray-900">
                      {ui(option.title)}
                    </span>

                    <span className="mt-1 block text-sm text-gray-500">
                      {ui(option.description)}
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

          {/* Navigation */}
          <div className="mt-9 flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="rounded-full border border-gray-300 px-7 py-3.5 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              {" "}
              {ui("← Back")}{" "}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!arrivalStatus}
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
