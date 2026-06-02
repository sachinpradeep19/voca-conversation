"use client";

import Vapi from "@vapi-ai/web";
import { useCallback, useEffect, useRef, useState } from "react";
import AccentPickerScreen from "@/app/components/AccentPickerScreen";
import AccentSettingsModal from "@/app/components/AccentSettingsModal";
import VocaLottiePanel from "@/app/components/VocaLottiePanel";
import { useAccentPreference } from "@/app/hooks/useAccentPreference";
import {
  assistantOverridesForAccent,
  isFinalTranscript,
  statusLabelForState,
  voiceLabelForAccent,
  type ConversationState,
} from "@/app/types/voca";

const ASSISTANT_ID = "4ab8a620-18df-4731-b8ab-dbcf4de73416";
const THEME_STORAGE_KEY = "voca-theme";
type ThemeMode = "dark" | "light";

export default function Home() {
  const vapiRef = useRef<Vapi | null>(null);
  const { accent, setAccent, hydrated, hasAccent } = useAccentPreference();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [state, setState] = useState<ConversationState>("ended");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [caption, setCaption] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [volumeLevel, setVolumeLevel] = useState(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) {
      setError("Missing NEXT_PUBLIC_VAPI_PUBLIC_KEY in .env.local");
      return;
    }

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    const onCallStart = () => {
      setError(null);
      setState("listening");
    };

    const onCallEnd = () => {
      setState("ended");
      setCaption(null);
      setVolumeLevel(0);
    };

    const onVolumeLevel = (volume: number) => {
      setVolumeLevel(volume);
    };

    const onSpeechStart = () => {
      setState("speaking");
    };

    const onSpeechEnd = () => {
      setState((current) => (current === "ended" ? "ended" : "listening"));
    };

    const onMessage = (message: unknown) => {
      if (!isFinalTranscript(message)) return;
      const normalized = message.transcript.trim().replace(/\s+/g, " ");
      const vocaNormalized = normalized
        // Common ASR slips
        .replace(/\bvolca\b/gi, "Voca")
        .replace(/\bvoba\b/gi, "Voca")
        .replace(/\bvoca\b/gi, "Voca")
        .replace(/\bboca\b/gi, "Voca")
        // Other mishears that look like a name
        .replace(/\bclara\b/gi, "Voca")
        .replace(/\bsagar\b/gi, "Voca")
        // Generic: V + (o) + (b|c) + A (handles "voba", "voca", with punctuation)
        .replace(/\bv[o0][bc]a\b/gi, "Voca")
        // Generic: B/V + (o) + (b|c) + A (handles "boca", "voca", etc.)
        .replace(/\b[vb][o0][bc]a\b/gi, "Voca")
        // Generic: allow spaces between letters ("v o b a")
        .replace(/\b[vb]\s*[o0]\s*[bc]\s*a\b/gi, "Voca");
      setCaption(vocaNormalized);
    };

    const onVapiError = (err: unknown) => {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" &&
              err !== null &&
              "message" in err &&
              typeof (err as { message: unknown }).message === "string"
            ? (err as { message: string }).message
            : "Something went wrong with the voice session.";
      setError(message);
      setState("ended");
      setCaption(null);
      setVolumeLevel(0);
    };

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("message", onMessage);
    vapi.on("error", onVapiError);
    vapi.on("volume-level", onVolumeLevel);

    return () => {
      vapi.removeListener("call-start", onCallStart);
      vapi.removeListener("call-end", onCallEnd);
      vapi.removeListener("speech-start", onSpeechStart);
      vapi.removeListener("speech-end", onSpeechEnd);
      vapi.removeListener("message", onMessage);
      vapi.removeListener("error", onVapiError);
      vapi.removeListener("volume-level", onVolumeLevel);
      vapi.stop();
      vapiRef.current = null;
    };
  }, []);

  const startConversation = useCallback(async () => {
    const vapi = vapiRef.current;
    if (!vapi || !accent) return;

    setError(null);
    setCaption(null);
    setState("connecting");

    try {
      await vapi.start(ASSISTANT_ID, assistantOverridesForAccent(accent));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to start conversation.";
      setError(message);
      setState("ended");
    }
  }, [accent]);

  const endConversation = useCallback(() => {
    vapiRef.current?.stop();
    setState("ended");
    setCaption(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  if (!hydrated) {
    return (
      <div
        className={`voca-shell flex min-h-full flex-1 items-center justify-center ${
          theme === "light" ? "voca-theme-light" : ""
        }`}
      >
        <p className="voca-loading">loading…</p>
      </div>
    );
  }

  if (!hasAccent || !accent) {
    return (
      <AccentPickerScreen
        onSelect={setAccent}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const selectedAccent = accent;
  const isInCall = state !== "ended";
  const canStart = state === "ended" && !error && accent !== null;
  const statusLabel = statusLabelForState(state);

  return (
    <div
      className={`voca-shell relative flex min-h-full flex-1 flex-col ${
        theme === "light" ? "voca-theme-light" : ""
      }`}
    >
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <VocaLottiePanel
          state={state}
          caption={caption}
          statusLabel={statusLabel}
          volumeLevel={volumeLevel}
          accentLabel={voiceLabelForAccent(selectedAccent)}
        />

        {error && (
          <p className="voca-error mt-6 max-w-md text-center" role="alert">
            {error}
          </p>
        )}

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          {!isInCall ? (
            <button
              type="button"
              onClick={startConversation}
              disabled={!canStart}
              className="voca-btn voca-btn-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              start
            </button>
          ) : (
            <button
              type="button"
              onClick={endConversation}
              className="voca-btn voca-btn-secondary"
            >
              end
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="voca-btn voca-btn-secondary"
          >
            settings
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="voca-btn voca-btn-secondary voca-theme-toggle"
          >
            {theme === "dark" ? "light mode" : "dark mode"}
          </button>
        </div>

        <p className="voca-hint mt-6 max-w-sm text-center leading-relaxed">
          tap start and allow microphone access. voice:{" "}
          {voiceLabelForAccent(selectedAccent)} ({selectedAccent}).
        </p>
      </main>

      {settingsOpen && (
        <AccentSettingsModal
          accent={selectedAccent}
          isInCall={isInCall}
          onAccentChange={setAccent}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
