"use client";

import TalkingLabsLogo from "@/app/components/TalkingLabsLogo";
import type { Accent } from "@/app/types/voca";

type AccentPickerScreenProps = {
  onSelect: (accent: Accent) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
};

export default function AccentPickerScreen({
  onSelect,
  theme,
  onToggleTheme,
}: AccentPickerScreenProps) {
  return (
    <div
      className={`voca-shell flex min-h-full flex-1 flex-col items-center justify-center px-4 py-8 ${
        theme === "light" ? "voca-theme-light" : ""
      }`}
    >
      <section className="voca-glass voca-accent-card w-full max-w-md px-6 py-10 sm:px-10">
        <div className="mb-2 flex justify-center">
          <TalkingLabsLogo size={64} />
        </div>
        <h1 className="mb-2 text-center text-lg font-medium tracking-wide voca-title">
          choose your voice
        </h1>
        <p className="voca-hint mb-8 text-center">
          pick the accent you prefer. you can change this anytime in settings.
        </p>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            className="voca-accent-option"
            onClick={() => onSelect("american")}
          >
            <span className="voca-accent-option-title">american</span>
            <span className="voca-accent-option-sub">voice: Clara</span>
          </button>
          <button
            type="button"
            className="voca-accent-option"
            onClick={() => onSelect("indian")}
          >
            <span className="voca-accent-option-title">indian</span>
            <span className="voca-accent-option-sub">voice: Sagar</span>
          </button>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onToggleTheme}
            className="voca-btn voca-btn-secondary voca-theme-toggle"
          >
            {theme === "dark" ? "light mode" : "dark mode"}
          </button>
        </div>
      </section>
    </div>
  );
}
