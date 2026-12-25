"use client";
import { useLanguage } from "@/app/context/LanguageContext";

import { guideOwner } from "@/lib/saveUserProfile";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const registrationQuestions = [
  {
    id: "personalId",
    title: "Do you have a Finnish personal identity code?",
    description:
      "A Finnish personal identity code (henkilötunnus) is used to identify you when dealing with Finnish authorities and services.",
    icon: "🪪",
  },
  {
    id: "address",
    title: "Have you registered your address in Finland?",
    description:
      "Address registration helps authorities maintain your residential information. This may involve the Digital and Population Data Services Agency (DVV).",
    icon: "🏠",
  },
  {
    id: "bank",
    title: "Do you have a Finnish bank account?",
    description:
      "A Finnish bank account can make everyday payments and accessing some Finnish services easier.",
    icon: "🏦",
  },
];

const options = [
  { id: "yes", title: "Yes", description: "I have completed this." },
  { id: "no", title: "No", description: "I haven't completed this yet." },
  {
    id: "in-progress",
    title: "Applied / In progress",
    description: "I have started the process.",
  },
];

export default function RegistrationPage() {
  const { ui } = useLanguage();
  const router = useRouter();

  const [answers, setAnswers] = useState<Record<string, string>>({
    personalId: "",
    address: "",
    bank: "",
  });

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }));
  };

  useEffect(() => {
    let active = true;
    guideOwner()
      .then((owner) => {
        if (!active || sessionStorage.getItem("finguide_owner") !== owner)
          return;
        const value = sessionStorage.getItem("finguide_registration");
        if (value) setAnswers(JSON.parse(value));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleNext = () => {
    const allAnswered = Object.values(answers).every((answer) => answer !== "");

    if (!allAnswered) return;

    sessionStorage.setItem("finguide_registration", JSON.stringify(answers));

    router.push("/personal-guide/interests");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-3xl">
            📋
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
            {" "}
            {ui("FinGuide Personal Assistant")}{" "}
          </p>

          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            {" "}
            {ui("Let's check your registrations")}{" "}
          </h1>

          <p className="mx-auto max-w-xl text-gray-600">
            {" "}
            {ui(
              "Tell us which important registrations and everyday services you have already completed in Finland.",
            )}{" "}
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm text-gray-500">
            <span>{ui("Your registrations")}</span>
            <span>{ui("Step 3 of 4")}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-3/4 rounded-full bg-green-600" />
          </div>
        </div>

        {/* Questions */}
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-9">
          <div className="space-y-9">
            {registrationQuestions.map((question, index) => (
              <div key={question.id}>
                <div className="mb-4 flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-2xl">
                    {question.icon}
                  </span>

                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-green-700">
                      {" "}
                      {ui("Question")} {index + 1}
                    </p>

                    <h2 className="text-lg font-bold text-gray-900">
                      {ui(question.title)}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-gray-500">
                      {ui(question.description)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {options.map((option) => {
                    const isSelected = answers[question.id] === option.id;

                    return (
                      <button
                        key={option.id}
                        aria-pressed={isSelected}
                        type="button"
                        onClick={() => handleAnswer(question.id, option.id)}
                        className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                          isSelected
                            ? "border-green-600 bg-green-50 ring-2 ring-green-100"
                            : "border-gray-200 hover:border-green-400 hover:bg-green-50/50"
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span className="font-semibold text-gray-900">
                            {ui(option.title)}
                          </span>

                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              isSelected
                                ? "border-green-600 bg-green-600 text-white"
                                : "border-gray-300"
                            }`}
                          >
                            {isSelected && <span className="text-xs">✓</span>}
                          </span>
                        </span>

                        <span className="mt-2 block text-xs text-gray-500">
                          {ui(option.description)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {index !== registrationQuestions.length - 1 && (
                  <div className="mt-8 border-b border-gray-100" />
                )}
              </div>
            ))}
          </div>

          {/* Navigation */}
          <div className="mt-10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push("/personal-guide/arrival")}
              className="rounded-full border border-gray-300 px-7 py-3.5 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              {" "}
              {ui("← Back")}{" "}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={Object.values(answers).some((answer) => answer === "")}
              className="rounded-full bg-green-600 px-8 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {" "}
              {ui("Next →")}{" "}
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          {" "}
          {ui("Your answers are used to personalise your guidance.")}{" "}
        </p>
      </div>
    </main>
  );
}
