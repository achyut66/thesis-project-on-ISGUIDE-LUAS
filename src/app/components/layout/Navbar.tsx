"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, MessageCircle, LogIn, UserPlus, LogOut } from "lucide-react";

import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../../context/LanguageContext";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const { t } = useLanguage();

  // Check login status and listen for authentication changes
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session error:", error);
      }

      setIsLoggedIn(!!session);
      setAuthLoading(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const navigationLinks = [
    {
      label: t("common.navigation.home"),
      href: "/",
    },
    {
      label: t("common.navigation.about"),
      href: "/#about",
    },
    {
      label: t("common.navigation.services"),
      href: "/#services",
    },
    {
      label: t("common.navigation.howItWorks"),
      href: "/#how-it-works",
    },
  ];

  const openChat = () => {
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent("finguide:open-chat"));
  };

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setMobileMenuOpen(false);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setIsLoggedIn(false);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className="hidden items-center gap-2 text-[18px] font-medium text-slate-700 md:flex"
        aria-label="Main navigation"
      >
        {navigationLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="
              group relative rounded-xl px-4 py-2.5
              transition-all duration-300 ease-out
              hover:-translate-y-0.5
              hover:bg-blue-50/80
              hover:text-blue-600
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-blue-600
            "
          >
            <span className="relative z-10">{link.label}</span>

            <span
              className="
                absolute bottom-1.5 left-4 right-4
                h-[2px] origin-left scale-x-0
                rounded-full bg-gradient-to-r
                from-blue-600 to-cyan-400
                transition-transform duration-300 ease-out
                group-hover:scale-x-100
              "
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>

      {/* Language Selector */}
      <LanguageSwitcher />

      {/* Desktop Authentication + Mobile Menu */}
      <div className="flex items-center gap-3">
        {/* Login and Register: Logged Out */}
        {!authLoading && !isLoggedIn && (
          <>
            <Link
              href="/login"
              className="
                hidden items-center gap-2 rounded-full
                border border-blue-200 px-4 py-2.5
                text-sm font-semibold text-blue-700
                transition-all duration-300
                hover:-translate-y-0.5
                hover:bg-blue-50
                md:inline-flex
              "
            >
              <LogIn size={17} />
              {t("common.navigation.login")}
            </Link>

            <Link
              href="/register"
              className="
                hidden items-center gap-2 rounded-full
                bg-green-600 px-5 py-2.5
                text-sm font-semibold text-white
                transition-all duration-300
                hover:-translate-y-0.5
                hover:bg-green-700
                hover:shadow-lg
                md:inline-flex
              "
            >
              <UserPlus size={17} />
              {t("common.navigation.register")}
            </Link>
          </>
        )}

        {/* Logout: Logged In */}
        {!authLoading && isLoggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="
              hidden items-center gap-2 rounded-full
              bg-red-600 px-5 py-2.5
              text-sm font-semibold text-white
              transition-all duration-300
              hover:-translate-y-0.5
              hover:bg-red-700
              hover:shadow-lg
              disabled:cursor-not-allowed
              disabled:opacity-60
              md:inline-flex
            "
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        )}

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          className="
            absolute left-0 right-0 top-full z-50
            flex flex-col gap-4
            border-t border-slate-100
            bg-white px-6 py-5
            text-sm font-medium shadow-lg
            md:hidden
          "
          aria-label="Mobile navigation"
        >
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="transition-colors hover:text-blue-600"
            >
              {link.label}
            </Link>
          ))}

          <div className="my-1 border-t border-gray-100" />

          {/* Mobile Login and Register */}
          {!authLoading && !isLoggedIn && (
            <>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 font-semibold text-blue-700"
              >
                <LogIn size={18} />
                {t("common.navigation.login")}
              </Link>

              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="
                  flex items-center justify-center gap-2
                  rounded-full bg-green-600 px-5 py-3
                  font-semibold text-white
                  transition hover:bg-green-700
                "
              >
                <UserPlus size={18} />
                {t("common.navigation.register")}
              </Link>
            </>
          )}

          {/* Mobile Logout */}
          {!authLoading && isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="
                flex items-center gap-2
                font-semibold text-red-600
                disabled:opacity-60
              "
            >
              <LogOut size={18} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          )}

          {/* Mobile AI Button */}
          <button
            type="button"
            onClick={openChat}
            className="flex items-center gap-2 text-left font-semibold text-blue-600 sm:hidden"
          >
            <MessageCircle size={17} />
            {t("common.buttons.askAI")}
          </button>
        </nav>
      )}
    </>
  );
}
