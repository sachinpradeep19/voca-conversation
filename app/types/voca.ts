export type ConversationState =
  | "ended"
  | "connecting"
  | "listening"
  | "speaking";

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
