"use client";

import type { Accent } from "@/app/types/voca";
import { voiceLabelForAccent } from "@/app/types/voca";

type AccentSettingsModalProps = {
  accent: Accent;
  isInCall: boolean;
  onAccentChange: (accent: Accent) => void;
  onClose: () => void;
};

export default function AccentSettingsModal({
  accent,
  isInCall,
  onAccentChange,
  onClose,
}: AccentSettingsModalProps) {
  return (
    <div
      className="voca-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voca-accent-settings-title"
      onClick={onClose}
    >
      <div
        className="voca-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="voca-accent-settings-title" className="text-base font-medium text-white">
            voice accent
          </h2>
          <button
            type="button"
            className="voca-modal-close"
            onClick={onClose}
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="voca-radio-row">
            <input
              type="radio"
              name="voca-accent"
              checked={accent === "american"}
              onChange={() => onAccentChange("american")}
              className="voca-radio-input"
            />
            <span>
              <span className="block font-medium text-white">american</span>
              <span className="voca-accent-option-sub">voice: Clara</span>
            </span>
          </label>

          <label className="voca-radio-row">
            <input
              type="radio"
              name="voca-accent"
              checked={accent === "indian"}
              onChange={() => onAccentChange("indian")}
              className="voca-radio-input"
            />
            <span>
              <span className="block font-medium text-white">indian</span>
              <span className="voca-accent-option-sub">voice: Sagar</span>
            </span>
          </label>
        </div>

        <p className="voca-hint mt-4 text-center text-xs">
          current: {voiceLabelForAccent(accent)}
          {isInCall ? " · applies on your next call" : ""}
        </p>
      </div>
    </div>
  );
}
