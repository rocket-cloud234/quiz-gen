
"use client";

import { Settings2, Sparkles, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen min-h-[100dvh] items-center justify-center bg-[#09090b] px-6 py-10 font-[Inter,sans-serif] text-[#f4f4f5]">
      <div className="w-full max-w-md text-center">

        {/* Icon */}
        <div className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#C2F545]/25 bg-[#C2F545]/[0.09] text-[#C2F545]">
          <Settings2 size={34} strokeWidth={1.7} />

          <Sparkles
            size={16}
            className="absolute -right-2 -top-2 text-[#C2F545]"
          />
        </div>

        {/* Status */}
        <span className="inline-flex items-center rounded-full border border-[#C2F545]/25 bg-[#C2F545]/[0.09] px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] text-[#C2F545]">
          COMING SOON
        </span>

        {/* Heading */}
        <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-[-1px] text-[#f4f4f5] sm:text-4xl">
          Settings are
          <br />
          <span className="text-[#C2F545]">
            coming soon.
          </span>
        </h1>

        {/* Description */}
        <p className="mx-auto mt-4 max-w-sm text-[13px] leading-7 text-[#85858d]">
          We're working on something great! Soon you'll be
          able to customize your QuizGen experience and
          manage your preferences.
        </p>

        {/* Back Home */}
        <button
          onClick={() => router.push("/")}
          className="mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#242428] bg-[#111114] px-5 py-3 text-xs font-semibold text-[#f4f4f5] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C2F545]/40 hover:bg-[#17171b] hover:text-[#C2F545] active:translate-y-0"
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>

      </div>
    </main>
  );
}
