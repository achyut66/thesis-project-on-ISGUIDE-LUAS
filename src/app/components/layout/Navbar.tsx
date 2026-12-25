"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Menu,
  X,
  MessageCircle,
  LogIn,
  UserPlus,
  LogOut,
  User,
} from "lucide-react";

import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../../context/LanguageContext";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const { ui, t } = useLanguage();

  const supabase = useMemo(() => createClient(), []);

  // Check authentication status
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted) {
        setIsLoggedIn(!!session);
        setAuthLoading(false);
      }
    };

    checkSession();

    // Listen for login and logout changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setIsLoggedIn(!!session);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Open AI chatbot
  const openChat = () => {
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent("finguide:open-chat"));
  };

  // Logout
  const handleLogout = async () => {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      alert("Unable to log out. Please try again.");
      setLoggingOut(false);
      return;
    }

    setIsLoggedIn(false);
    setMobileMenuOpen(false);
    setLoggingOut(false);

    window.location.replace("/");
  };

  // Navigation links
  const navigationLinks = [
    { label: t("common.navigation.home"), href: "/" },
    { label: t("common.navigation.about"), href: "/#about" },
    { label: t("common.navigation.services"), href: "/#services" },
    {
      label: t("common.navigation.howItWorks"),
      href: "/#how-it-works",
    },
    ...(isLoggedIn
      ? [{ label: ui("My guide"), href: "/personal-guide/dashboard" }]
      : []),
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className="hidden items-center gap-2 text-base font-medium text-slate-700 xl:flex"
        aria-label="Main navigation"
      >
        {navigationLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group relative rounded-lg px-3 py-2 font-medium text-slate-700 transition-colors duration-300 hover:text-green-700"
          >
            <span className="relative z-10">{link.label}</span>

            {/* Animated underline */}
            <span
              className="absolute bottom-1 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.35)] transition-all duration-300 ease-out group-hover:w-[65%]"
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>

      {/* Right Side Actions */}
      <div className="flex items-center gap-2">
        <LanguageSwitcher />

        {/* Show Login and Register when logged out */}
        {!authLoading && !isLoggedIn && (
          <>
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-700 transition hover:bg-blue-50 xl:inline-flex"
            >
              <LogIn size={17} />
              {t("common.navigation.login")}
            </Link>

            <Link
              href="/register"
              className="hidden items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-700 xl:inline-flex"
            >
              <UserPlus size={17} />
              {t("common.navigation.register")}
            </Link>
          </>
        )}

        {/* Show View Profile and Logout when logged in */}
        {!authLoading && isLoggedIn && (
          <>
            <Link
              href="/profile"
              className="hidden items-center gap-2 rounded-lg border border-green-600 px-4 py-2 font-medium text-green-700 transition hover:bg-green-50 xl:inline-flex"
            >
              <User size={17} />
              {t("common.navigation.viewProfile")}
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 xl:inline-flex"
            >
              <LogOut size={17} />
              {loggingOut ? "…" : t("common.navigation.logout")}
            </button>
          </>
        )}

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 xl:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav
          className="absolute left-0 top-full z-50 flex w-full flex-col gap-2 border-t border-gray-100 bg-white/95 px-5 py-5 shadow-lg xl:hidden"
          aria-label="Mobile navigation"
        >
          {/* Main Navigation Links */}
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-3 font-medium text-slate-700 transition hover:bg-green-50 hover:text-green-700"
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
                className="flex items-center gap-2 rounded-lg px-3 py-3 font-medium text-blue-700 transition hover:bg-blue-50"
              >
                <LogIn size={18} />
                {t("common.navigation.login")}
              </Link>

              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-3 font-medium text-white transition hover:bg-green-700"
              >
                <UserPlus size={18} />
                {t("common.navigation.register")}
              </Link>
            </>
          )}

          {/* Mobile View Profile and Logout */}
          {!authLoading && isLoggedIn && (
            <>
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-3 font-medium text-green-700 transition hover:bg-green-50"
              >
                <User size={18} />
                {t("common.navigation.viewProfile")}
              </Link>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
              >
                <LogOut size={18} />
                {loggingOut ? "…" : t("common.navigation.logout")}
              </button>
            </>
          )}

          {/* Mobile AI Chat Button */}
          <div className="my-1 border-t border-gray-100" />

          <button
            onClick={openChat}
            className="flex items-center gap-2 rounded-lg px-3 py-3 font-medium text-green-700 transition hover:bg-green-50"
          >
            <MessageCircle size={18} />
            {t("common.buttons.askAI")}
          </button>
        </nav>
      )}
    </>
  );
}
