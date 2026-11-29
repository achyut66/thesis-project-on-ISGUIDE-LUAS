"use client";

import Link from "next/link";
import { useLanguage } from "../../context/LanguageContext";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  HelpCircle,
  Info,
  BookOpen,
  Languages,
} from "lucide-react";

import ServiceCard, {
  type ServiceIconName,
} from "../../components/services/ServiceCard";

// Static metadata stays unchanged across languages.
const educationServices: {
  id: string;
  name: string;
  icon: ServiceIconName;
  website: string;
}[] = [
  {
    id: "studyinfo",
    name: "Studyinfo",
    icon: "GraduationCap",
    website: "https://studyinfo.fi/",
  },
  {
    id: "edufi",
    name: "EDUFI",
    icon: "Landmark",
    website: "https://www.oph.fi/en",
  },
  {
    id: "integration",
    name: "Integration Services",
    icon: "Globe2",
    website: "https://kotoutuminen.fi/en/frontpage",
  },
];

const responsibilities = [
  "studyProgrammes",
  "applications",
  "recognition",
  "languageCourses",
  "integrationGuidance",
  "educationSystem",
];

const languageOptions = [
  "university",
  "adultEducation",
  "integrationTraining",
  "online",
];
const faqIds = ["q1", "q2", "q3", "q4", "q5", "q6", "q7"];

// ================= PAGE COMPONENT =================

export default function EducationAndIntegrationPage() {
  const { t } = useLanguage();

  const translationKey = "services.educations";
  const tr = (key: string) => t(`${translationKey}.${key}`);
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-teal-50 py-16 sm:py-24">
        {/* Background Decoration */}
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          {/* Back Navigation */}
          <Link
            href="/#services"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
          >
            <ArrowLeft size={17} />
            {tr("hero.back")}
          </Link>

          {/* Category Label */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
            <GraduationCap size={16} />
            {tr("hero.badge")}
          </div>

          {/* Heading */}
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {tr("hero.titleFirst")}{" "}
            <span className="text-blue-600">{tr("hero.titleHighlight")}</span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-3xl text-lg leading-8 text-slate-600">
            {tr("hero.description1")}
          </p>

          <p className="mt-4 max-w-3xl leading-8 text-slate-600">
            {tr("hero.description2")}
          </p>

          {/* Quick Information */}
          <div className="mt-9 flex flex-wrap gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              <CheckCircle2 size={17} className="text-teal-600" />
              {tr("hero.serviceCount")}
            </span>

            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              <CheckCircle2 size={17} className="text-teal-600" />
              {tr("hero.officialResources")}
            </span>
          </div>
        </div>
      </section>

      {/* ================= SERVICES SECTION ================= */}

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Section Heading */}
          <div className="mb-12 max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              {tr("serviceSection.badge")}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {tr("serviceSection.title")}
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              {tr("serviceSection.description")}
            </p>
          </div>

          {/* Service Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {educationServices.map((service) => (
              <ServiceCard
                key={service.id}
                name={service.name}
                icon={service.icon}
                website={service.website}
                category={tr(`serviceCards.${service.id}.category`)}
                description={tr(`serviceCards.${service.id}.description`)}
                question={tr(`serviceCards.${service.id}.question`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================= RESPONSIBILITIES SECTION ================= */}

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Heading */}
          <div className="mb-12 max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              {tr("responsibilities.badge")}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {tr("responsibilities.title")}
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              {tr("responsibilities.description")}
            </p>
          </div>

          {/* Responsibility Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            {responsibilities.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <CheckCircle2 size={21} />
                  </span>

                  <div>
                    <h3 className="text-lg font-bold">
                      {tr(`responsibilities.items.${item}.title`)}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-blue-600">
                      {tr(`responsibilities.items.${item}.authority`)}
                    </p>

                    <p className="mt-3 leading-7 text-slate-600">
                      {tr(`responsibilities.items.${item}.description`)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= LANGUAGE LEARNING SECTION ================= */}

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* Left Content */}
            <div>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Languages size={27} />
              </span>

              <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-600">
                {tr("languageLearning.badge")}
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                {tr("languageLearning.title")}
              </h2>

              <p className="mt-6 leading-8 text-slate-600">
                {tr("languageLearning.description1")}
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                {tr("languageLearning.description2")}
              </p>

              <a
                href="https://www.infofinland.fi/en/finnish-and-swedish/finnish-language"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-800"
              >
                {tr("languageLearning.link")}
                <ArrowRight size={18} />
              </a>
            </div>

            {/* Right Information Card */}
            <div className="rounded-3xl border border-blue-100 bg-white p-8 shadow-sm sm:p-10">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <BookOpen size={24} />
                </span>

                <h3 className="text-xl font-bold">
                  {tr("languageLearning.cardTitle")}
                </h3>
              </div>

              <div className="space-y-5">
                {languageOptions.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-1 shrink-0 text-teal-600"
                    />

                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {tr(`languageLearning.items.${item}.title`)}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {tr(`languageLearning.items.${item}.description`)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          {/* FAQ Heading */}
          <div className="mb-12 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <HelpCircle size={27} />
            </span>

            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-600">
              {tr("faq.badge")}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {tr("faq.title")}
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              {tr("faq.description")}
            </p>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-4">
            {faqIds.map((faq) => (
              <details
                key={faq}
                className="group rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 shadow-sm transition hover:border-blue-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {tr(`faq.items.${faq}.question`)}

                  <span className="shrink-0 text-blue-600 transition-transform group-open:rotate-90">
                    <ArrowRight size={19} />
                  </span>
                </summary>

                <p className="mt-5 border-t border-slate-200 pt-5 leading-7 text-slate-600">
                  {tr(`faq.items.${faq}.answer`)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= INFORMATION NOTICE ================= */}

      <section className="bg-[#f8fafc] py-14">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:p-8">
            <Info size={24} className="mt-1 shrink-0 text-blue-600" />

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {tr("notice.title")}
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                {tr("notice.description1")}
              </p>

              <p className="mt-3 leading-7 text-slate-600">
                {tr("notice.description2")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
