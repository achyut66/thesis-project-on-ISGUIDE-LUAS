"use client";

import Link from "next/link";
import { Globe2 } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function Footer() {
  const { ui, t } = useLanguage();

  return (
    <footer className="site-glass border-t border-white/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pt-12 pb-28 sm:px-8 md:flex-row md:items-center md:justify-between">
        {/* ================= LEFT: BRAND ================= */}

        <div className="flex items-center gap-3">
          {/* Brand Icon */}
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Globe2 size={23} />
          </span>

          {/* Brand Text */}
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900">
              Fin<span className="text-blue-600">Guide</span>
            </p>

            <p className="mt-1 text-xs text-slate-600">
              {t("common.footer.subtitle")}
            </p>
          </div>
        </div>

        {/* ================= RIGHT: DISCLAIMER ================= */}

        <div className="max-w-xl text-sm leading-7 text-slate-600 md:text-right">
          <p>{t("common.footer.disclaimer")}</p>

          <p>{t("common.footer.verification")}</p>
          <nav className="mt-3 flex flex-wrap gap-5 md:justify-end text-blue-800 font-semibold underline-offset-4 [&_a:hover]:underline">
            <Link href="/help">{ui("Help and information")}</Link>
            <Link href="/help#privacy">{ui("Privacy")}</Link>
            <Link href="/feedback">{ui("Feedback")}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
