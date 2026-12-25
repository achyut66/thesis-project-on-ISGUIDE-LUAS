"use client";

import Link from "next/link";
import { useLanguage } from "../../context/LanguageContext";

import {
  ArrowLeft,
  ArrowRight,
  Globe2,
  CheckCircle2,
  HelpCircle,
  Info,
  Languages,
  BookOpen,
  MapPinned,
  ExternalLink,
} from "lucide-react";

import ServiceCard, {
  type ServiceIconName,
} from "../../components/services/ServiceCard";

type GeneralService = {
  name: string;
  category: string;
  description: string;
  icon: ServiceIconName;
  website: string;
  question: string;
};

export default function GeneralInformationPage() {
  const { t } = useLanguage();

  const translationKey = "services.general";
  const tr = (key: string) => t(`${translationKey}.${key}`);

  // ================= SERVICE DATA =================

  const generalServices: GeneralService[] = (
    [
      {
        id: "infoFinland",
        name: "InfoFinland",
        icon: "Globe2",
        website: "https://www.infofinland.fi/en",
      },
      {
        id: "suomi",
        name: "Suomi.fi",
        icon: "Landmark",
        website: "https://www.suomi.fi/frontpage",
      },
      {
        id: "finland",
        name: "Finland.fi",
        icon: "BookOpen",
        website: "https://finland.fi/",
      },
      {
        id: "newcomer",
        name: "Newcomer Guidance",
        icon: "IdCard",
        website: "https://www.infofinland.fi/en/moving-to-finland",
      },
    ] as const
  ).map(({ id, ...item }) => ({
    ...item,
    category: tr(`serviceCards.${id}.category`),
    description: tr(`serviceCards.${id}.description`),
    question: tr(`serviceCards.${id}.question`),
  }));

  // ================= RESPONSIBILITIES =================

  const responsibilities = [
    "multilingual",
    "publicServices",
    "society",
    "firstSteps",
    "correctAuthority",
    "everyday",
  ].map((id) => ({
    id,
    title: tr(`responsibilities.items.${id}.title`),
    authority: tr(`responsibilities.items.${id}.authority`),
    description: tr(`responsibilities.items.${id}.description`),
  }));

  // ================= MULTILINGUAL GUIDANCE =================

  const guidanceItems = [
    "resources",
    "instructions",
    "officialSources",
    "localGuidance",
  ].map((id) => ({
    id,
    title: tr(`multilingualGuidance.items.${id}.title`),
    description: tr(`multilingualGuidance.items.${id}.description`),
  }));

  // ================= NEWCOMER CHECKLIST =================

  const newcomerChecklist = [
    "residence",
    "registration",
    "housing",
    "banking",
    "healthcare",
    "taxes",
    "localServices",
    "language",
  ].map((id) => ({
    id,
    title: tr(`newcomerChecklist.items.${id}.title`),
    description: tr(`newcomerChecklist.items.${id}.description`),
  }));

  // ================= FREQUENTLY ASKED QUESTIONS =================

  const faqs = Array.from({ length: 8 }, (_, index) => {
    const id = `q${index + 1}`;

    return {
      id,
      question: tr(`faq.items.${id}.question`),
      answer: tr(`faq.items.${id}.answer`),
    };
  });

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-teal-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <Link
            href="/#services"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
          >
            <ArrowLeft size={17} />
            {tr("hero.back")}
          </Link>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
            <Globe2 size={16} />
            {tr("hero.badge")}
          </div>

          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {tr("hero.titleFirst")}{" "}
            <span className="text-blue-600">{tr("hero.titleHighlight")}</span>
          </h1>

          <p className="mt-7 max-w-3xl text-lg leading-8 text-slate-600">
            {tr("hero.description1")}
          </p>

          <p className="mt-4 max-w-3xl leading-8 text-slate-600">
            {tr("hero.description2")}
          </p>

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

          <div className="grid gap-6 sm:grid-cols-2">
            {generalServices.map((service) => (
              <ServiceCard key={service.name} {...service} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= RESPONSIBILITIES SECTION ================= */}

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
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

          <div className="grid gap-5 md:grid-cols-2">
            {responsibilities.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <CheckCircle2 size={21} />
                  </span>

                  <div>
                    <h3 className="text-lg font-bold">{item.title}</h3>

                    <p className="mt-2 text-sm font-semibold text-blue-600">
                      {item.authority}
                    </p>

                    <p className="mt-3 leading-7 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MULTILINGUAL GUIDANCE ================= */}

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Languages size={27} />
              </span>

              <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-600">
                {tr("multilingualGuidance.badge")}
              </p>

              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                {tr("multilingualGuidance.title")}
              </h2>

              <p className="mt-6 leading-8 text-slate-600">
                {tr("multilingualGuidance.description1")}
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                {tr("multilingualGuidance.description2")}
              </p>

              <a
                href="https://www.infofinland.fi/en"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-800"
              >
                {tr("multilingualGuidance.link")}
                <ExternalLink size={18} />
              </a>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-white p-8 shadow-sm sm:p-10">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <BookOpen size={24} />
                </span>

                <h3 className="text-xl font-bold">
                  {tr("multilingualGuidance.cardTitle")}
                </h3>
              </div>

              <div className="space-y-5">
                {guidanceItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-1 shrink-0 text-teal-600"
                    />

                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= NEWCOMER CHECKLIST ================= */}

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 max-w-3xl">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <MapPinned size={26} />
            </span>

            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-600">
              {tr("newcomerChecklist.badge")}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {tr("newcomerChecklist.title")}
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              {tr("newcomerChecklist.description")}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {newcomerChecklist.map((item, index) => (
              <div
                key={item.id}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 transition hover:border-blue-200 hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-600">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm leading-7 text-slate-500">
            {tr("newcomerChecklist.note")}
          </p>
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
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

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {faq.question}

                  <span className="shrink-0 text-blue-600 transition-transform group-open:rotate-90">
                    <ArrowRight size={19} />
                  </span>
                </summary>

                <p className="mt-5 border-t border-slate-100 pt-5 leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= INFORMATION NOTICE ================= */}

      <section className="bg-white py-14">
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
