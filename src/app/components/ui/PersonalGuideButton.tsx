"use client";

import { useRouter } from "next/navigation";

export default function PersonalGuideButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/personal-guide")}
      className="inline-flex items-center justify-center gap-3 rounded-full bg-green-400 px-24 py-4 text-base font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-green-400 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-green-300"
    >
      Get Your Personalised Finland Guide
      <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </button>
  );
}
