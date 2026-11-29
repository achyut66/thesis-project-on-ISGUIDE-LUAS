"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  CheckCircle2,
  HelpCircle,
  Info,
} from "lucide-react";
import ServiceCard, {
  type ServiceIconName,
} from "../../components/services/ServiceCard";
import { useLanguage } from "../../context/LanguageContext";

type HealthcareService = {
  id: "kela" | "mykanta" | "omaolo";
  name: string;
  icon: ServiceIconName;
  website: string;
};

const healthcareServices: HealthcareService[] = [
  {
    id: "kela",
    name: "Kela",
    icon: "HeartPulse",
    website: "https://www.kela.fi/main-page",
  },
  {
    id: "mykanta",
    name: "MyKanta",
    icon: "IdCard",
    website: "https://www.kanta.fi/en/mykanta",
  },
  {
    id: "omaolo",
    name: "Omaolo",
    icon: "Globe2",
    website: "https://www.omaolo.fi/",
  },
];

const responsibilities = [
  "kela",
  "mykanta",
  "omaolo",
  "localHealthcare",
] as const;
const faqs = ["q1", "q2", "q3", "q4", "q5", "q6"] as const;

export default function HealthcareAndSocialSecurityPage() {
  const { t } = useLanguage();
  const translationKey = "services.healthcare";
  const tr = (key: string) => t(`${translationKey}.${key}`);

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* HERO SECTION */}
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
            <HeartPulse size={16} />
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

      {/* SERVICES SECTION */}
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {healthcareServices.map((service) => (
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

      {/* RESPONSIBILITIES SECTION */}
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
            {responsibilities.map((id) => (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <CheckCircle2 size={21} />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">
                      {tr(`responsibilities.items.${id}.title`)}
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-blue-600">
                      {tr(`responsibilities.items.${id}.authority`)}
                    </p>
                    <p className="mt-3 leading-7 text-slate-600">
                      {tr(`responsibilities.items.${id}.description`)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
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
            {faqs.map((id) => (
              <details
                key={id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {tr(`faq.items.${id}.question`)}
                  <span className="shrink-0 text-blue-600 transition-transform group-open:rotate-90">
                    <ArrowRight size={19} />
                  </span>
                </summary>
                <p className="mt-5 border-t border-slate-100 pt-5 leading-7 text-slate-600">
                  {tr(`faq.items.${id}.answer`)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* EMERGENCY INFORMATION */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="mb-6 flex items-start gap-4 rounded-2xl border border-red-100 bg-red-50 p-6 sm:p-8">
            <HeartPulse size={24} className="mt-1 shrink-0 text-red-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {tr("emergency.title")}
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                {tr("emergency.description1")}
              </p>
              <p className="mt-3 leading-7 text-slate-600">
                {tr("emergency.description2")}
              </p>
            </div>
          </div>

          {/* GENERAL NOTICE */}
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
