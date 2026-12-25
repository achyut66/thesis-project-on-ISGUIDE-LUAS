"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../context/LanguageContext";

export default function LoginPage() {
  const supabase = createClient();
  const { ui, t, changeLanguage } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (new URLSearchParams(location.search).has("error")) {
      queueMicrotask(() =>
        setError("Verification failed. Request a new link."),
      );
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // 1. Authenticate the user.
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        throw loginError;
      }

      if (!data.user) {
        throw new Error("Unable to retrieve your account.");
      }

      const language = data.user.user_metadata.language;
      if (["en", "fi", "sv", "ne"].includes(language)) changeLanguage(language);
      const { data: assurance, error } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error) throw error;
      window.location.replace(
        assurance.currentLevel === "aal1" && assurance.nextLevel === "aal2"
          ? "/verify"
          : "/personal-guide/dashboard",
      );
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl sm:p-10">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-3xl">
            🌿
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-green-700">
            {" "}
            {ui("Welcome to FinGuide")}{" "}
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            {ui("Welcome back")}
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            {" "}
            {ui("Log in to continue your personalised Finland journey.")}{" "}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {" "}
              {ui("Email address")}{" "}
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={ui("Enter your email")}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {" "}
              {ui("Password")}{" "}
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={ui("Enter your password")}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {ui(error)}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-green-600 px-6 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? ui("Logging in...") : t("common.navigation.login")}
          </button>
        </form>
        <Link
          className="block mt-4 text-center text-green-800 underline"
          href="/recover"
        >
          {ui("Forgot password or need a verification link?")}
        </Link>
        {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "true" && (
          <button
            className="mt-4 w-full rounded-full border p-3"
            onClick={async () => {
              const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: { redirectTo: location.origin + "/auth/callback" },
              });
              if (error) setError(error.message);
            }}
          >
            {ui("Continue with Google")}
          </button>
        )}

        <div className="mt-7 text-center text-sm text-gray-600">
          {" "}
          {ui("Don't have an account?")}{" "}
          <Link
            href="/register"
            className="font-semibold text-green-700 hover:text-green-800"
          >
            {t("common.navigation.register")}
          </Link>
        </div>
      </div>
    </main>
  );
}
