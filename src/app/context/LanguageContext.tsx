"use client";
import labels from "@/locales/interface.json";
import { translate } from "../../lib/translate";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const supportedLanguages = {
  en: "English",
  fi: "Finnish",
  sv: "Swedish",
  ne: "Nepali",
} as const;

export type LanguageCode = keyof typeof supportedLanguages;

type LanguageContextType = {
  language: LanguageCode;
  changeLanguage: (language: LanguageCode) => void;
  ui: (label: string) => string;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

function isLanguageCode(value: string | null): value is LanguageCode {
  return value !== null && Object.hasOwn(supportedLanguages, value);
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("finguide:language-change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("finguide:language-change", listener);
  };
}

function readLanguage(): LanguageCode {
  let saved;
  try {
    saved = localStorage.getItem("finguide-language");
  } catch {
    return "en";
  }
  return isLanguageCode(saved) ? saved : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribe,
    readLanguage,
    (): LanguageCode => "en",
  );
  const ui = (label: string): string => {
    if (language === "en" || !Object.hasOwn(labels, label)) return label;
    return labels[label as keyof typeof labels][language];
  };
  const t = (key: string) => translate(language, key);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = (newLanguage: LanguageCode) => {
    localStorage.setItem("finguide-language", newLanguage);

    window.dispatchEvent(
      new CustomEvent("finguide:language-change", {
        detail: { language: newLanguage },
      }),
    );
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        ui,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
