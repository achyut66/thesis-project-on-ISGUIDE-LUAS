"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "../../context/LanguageContext";

export default function PersonalGuideButton() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <button
      onClick={() => router.push("/personal-guide")}
      className="inline-flex items-center justify-center gap-3 rounded-full bg-teal-700 px-4 sm:px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-teal-800 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-green-300"
    >
      {t("home.hero.finGuideButton")}
      <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </button>
  );
}
