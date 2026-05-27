import type { AssistantOverrides } from "@vapi-ai/web/dist/api";

export type ConversationState =
  | "ended"
  | "connecting"
  | "listening"
  | "speaking";

export type Accent = "american" | "indian";

export const ACCENT_STORAGE_KEY = "voca-accent";

export function isAccent(value: string | null): value is Accent {
  return value === "american" || value === "indian";
}

export function voiceLabelForAccent(accent: Accent): string {
  return accent === "american" ? "Clara" : "Sagar";
}

/** Vapi voice override per accent (same assistant, different TTS voice). */
export function assistantOverridesForAccent(
  accent: Accent,
): AssistantOverrides {
  const voice =
    accent === "american"
      ? { provider: "vapi" as const, voiceId: "Clara" }
      : { provider: "vapi" as const, voiceId: "Sagar", speed: 0.9 };

  return {
    voice: voice as unknown as AssistantOverrides["voice"],
  };
}

export type LottieAnimations = {
  idle: object;
  listening: object;
  speaking: object;
};

export interface VapiTranscriptMessage {
  type: string;
  role?: "assistant" | "user";
  transcriptType?: "partial" | "final";
  transcript?: string;
}

export function isFinalTranscript(
  message: unknown,
): message is VapiTranscriptMessage & { transcript: string } {
  if (!message || typeof message !== "object") return false;
  const m = message as VapiTranscriptMessage;
  if (m.type !== "transcript") return false;
  return (
    m.transcriptType === "final" &&
    typeof m.transcript === "string" &&
    m.transcript.length > 0
  );
}

export function statusLabelForState(state: ConversationState): string {
  switch (state) {
    case "ended":
      return "ready";
    case "connecting":
      return "connecting…";
    case "listening":
      return "listening…";
    case "speaking":
      return "voca is speaking…";
  }
}
