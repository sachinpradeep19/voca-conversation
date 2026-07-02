"use client";

import TalkingLabsLogo from "@/app/components/TalkingLabsLogo";
import VocaWaveform from "@/app/components/VocaWaveform";
import type { ConversationState } from "@/app/types/voca";

type VocaLottiePanelProps = {
  state: ConversationState;
  caption: string | null;
  statusLabel: string;
  volumeLevel?: number;
  accentLabel?: string;
};

function statusClass(state: ConversationState): string {
  if (state === "speaking") return "voca-status-speaking";
  if (state === "ended") return "voca-status-idle";
  return "voca-status-active";
}

export default function VocaLottiePanel({
  state,
  caption,
  statusLabel,
  volumeLevel = 0,
  accentLabel,
}: VocaLottiePanelProps) {
  const isSpeaking = state === "speaking";
  const isListening = state === "listening";
  const volumeBoost = Math.min(1, volumeLevel * 1.2);

  return (
    <section
      className="voca-glass relative flex w-full max-w-lg flex-col items-center px-6 py-10 sm:px-10 sm:py-14"
      aria-live="polite"
      aria-label="voca voice companion"
    >
      <TalkingLabsLogo className="mb-2" size={64} />
      {accentLabel && (
        <p className="voca-hint mb-6 text-[10px] tracking-[0.2em] uppercase">
          {accentLabel}
        </p>
      )}
      {!accentLabel && <div className="mb-8" />}

      <div
        className={`voca-orb-wrap relative flex items-center justify-center transition-all duration-500 ease-out ${
          isSpeaking ? "voca-orb-speaking" : ""
        } ${isListening ? "voca-orb-listening" : ""}`}
        style={
          isSpeaking || isListening
            ? { transform: `scale(${1 + volumeBoost * 0.03})` }
            : undefined
        }
      >
        {(isSpeaking || isListening) && (
          <div className="voca-orb-glow" aria-hidden />
        )}
        <VocaWaveform state={state} volumeLevel={volumeLevel} />
      </div>

      <p className={`voca-status mt-8 ${statusClass(state)}`}>
        {statusLabel.toLowerCase()}
      </p>

      <div className="relative mt-auto w-full pt-10">
        <p
          className={`voca-caption pointer-events-none text-center text-sm leading-relaxed transition-opacity duration-500 ${
            caption ? "opacity-90" : "opacity-0"
          }`}
          aria-hidden={!caption}
        >
          {caption ?? "\u00a0"}
        </p>
      </div>
    </section>
  );
}
