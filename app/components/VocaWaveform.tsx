"use client";

import type { CSSProperties } from "react";
import type { ConversationState } from "@/app/types/voca";

type BarConfig = {
  height: number;
  variant: "blue" | "yellow";
  dot?: boolean;
  delay: number;
};

const BARS: BarConfig[] = [
  { height: 36, variant: "blue", dot: true, delay: 0 },
  { height: 52, variant: "yellow", delay: 0.08 },
  { height: 68, variant: "blue", dot: true, delay: 0.16 },
  { height: 88, variant: "yellow", delay: 0.04 },
  { height: 72, variant: "blue", dot: true, delay: 0.12 },
  { height: 48, variant: "yellow", delay: 0.2 },
  { height: 32, variant: "blue", dot: true, delay: 0.1 },
];

type VocaWaveformProps = {
  state: ConversationState;
  volumeLevel?: number;
};

function waveformClass(state: ConversationState): string {
  if (state === "speaking") return "voca-waveform-speaking";
  if (state === "listening") return "voca-waveform-listening";
  return "voca-waveform-idle";
}

export default function VocaWaveform({
  state,
  volumeLevel = 0,
}: VocaWaveformProps) {
  const volumeBoost = 1 + Math.min(1, volumeLevel) * 0.25;

  return (
    <div
      className={`voca-waveform ${waveformClass(state)}`}
      style={{ "--voca-volume": volumeBoost } as CSSProperties}
      aria-hidden
    >
      {BARS.map((bar, index) => (
        <div key={index} className="voca-bar-col">
          {bar.dot && (
            <span
              className={`voca-dot voca-dot-${bar.variant}`}
              style={{ animationDelay: `${bar.delay}s` }}
            />
          )}
          <span
            className={`voca-bar voca-bar-${bar.variant}`}
            style={{
              height: `${bar.height}px`,
              animationDelay: `${bar.delay}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
