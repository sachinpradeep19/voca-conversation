# Voca — End-to-End Design Document

**Product:** Voca — premium, voice-first AI companion  
**Stack:** Next.js (App Router) + Vapi Web SDK + Vapi Assistant (dashboard)  
**Repository:** [github.com/sachinpradeep19/voca-conversation](https://github.com/sachinpradeep19/voca-conversation)  
**Assistant ID:** `4ab8a620-18df-4731-b8ab-dbcf4de73416`

---

## 1. Executive summary

Voca is a browser-based voice companion inspired by ChatGPT Voice, Sesame, and ambient AI products. Users **manually start** a session, grant microphone access, and speak naturally. The assistant replies through **Vapi** (GPT-4o + Deepgram + Vapi TTS—Clara for American or Rohan for Indian). The UI stays **immersive and minimal**: a centered waveform visualizer, short status text, and a single latest caption line—no chat bubbles or transcript history.

| Layer | Responsibility |
|--------|----------------|
| **Vapi Assistant (cloud)** | Personality, model, transcriber, voice, first message, tools |
| **Web app (client)** | UX, state machine, waveform, captions, `vapi.start()` / `vapi.stop()` |
| **User device** | Mic capture, speaker playback, permissions |

---

## 2. Product principles

1. **Voice-first** — Speaking is the primary modality; text is ambient support only.
2. **Intentional start** — No autoplay mic; user taps **start** and accepts permission.
3. **Calm premium UI** — Black canvas, auravo orange/red waveform, glass panel, lowercase typography.
4. **Transparent state** — User always knows: ready → connecting → listening → speaking.
5. **Low cognitive load** — One action (start/end), one line of caption, no scrollable history.

---

## 3. End-to-end user journey

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web App
  participant V as Vapi SDK
  participant A as Vapi Assistant

  U->>W: Open app
  W->>W: Load UI (waveform idle)
  U->>W: Pick accent (American / Indian)
  U->>W: Tap start
  W->>W: State = connecting
  W->>V: vapi.start(ASSISTANT_ID, assistantOverrides.voice)
  U->>U: Browser mic permission
  V->>A: Establish web call
  A-->>V: First message (TTS)
  V-->>W: call-start
  W->>W: State = listening
  V-->>W: speech-start / speech-end
  W->>W: State = speaking / listening
  V-->>W: message (final transcript)
  W->>W: Update caption
  U->>W: Tap end
  W->>V: vapi.stop()
  V-->>W: call-end
  W->>W: State = ended, clear caption
```

### 3.1 Screen states (client)

| State | User sees | Vapi behavior |
|--------|-----------|----------------|
| `ended` | “ready”, idle waveform, **start** enabled | No active call |
| `connecting` | “connecting…”, idle waveform | Call establishing |
| `listening` | “listening…”, attentive pulse | User turn / assistant silent |
| `speaking` | “voca is speaking…”, energetic pulse + glow | Assistant TTS active |

### 3.2 Events wired in the app

| Event | Client action |
|--------|----------------|
| `call-start` | `listening`, clear errors |
| `call-end` | `ended`, clear caption & volume |
| `speech-start` | `speaking` |
| `speech-end` | `listening` (if still in call) |
| `message` | Update caption if `transcriptType === "final"` |
| `volume-level` | Drive waveform scale boost |
| `error` | Show message, reset to `ended` |

### 3.3 Accent picker & settings (client-side)

Voca asks for an accent preference on first visit (or if there is no saved preference yet).

- **Initial screen:** users pick `american` (Clara) or `indian` (Rohan).
- **Settings modal:** users can change accent anytime; the change applies on the **next** call.
- **Voice override on Start:** the client passes `assistantOverrides.voice` into `vapi.start()` so the same assistant can sound different based on accent.

Current mapping:

- `american` → `voiceId: "Clara"`
- `indian` → `voiceId: "Rohan"` (with slower `speed: 0.9`)

---

## 4. System architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser (Next.js client)                                │
│  ┌─────────────┐  ┌──────────────────┐  ┌────────────┐ │
│  │ page.tsx    │  │ VocaLottiePanel  │  │ VocaWaveform│ │
│  │ Vapi client │  │ status + caption │  │ CSS bars    │ │
│  └──────┬──────┘  └──────────────────┘  └────────────┘ │
│         │ @vapi-ai/web                                   │
└─────────┼───────────────────────────────────────────────┘
          │ WebRTC / Daily (via SDK)
          ▼
┌─────────────────────────────────────────────────────────┐
│  Vapi Cloud                                              │
│  Assistant: Voca                                         │
│  • Model: GPT-4o                                         │
│  • Transcriber: Deepgram                                 │
│  • Voice: Vapi / Clara                                   │
│  • System prompt + first message                         │
└─────────────────────────────────────────────────────────┘
```

### 4.1 Environment variables

| Variable | Where | Purpose |
|----------|--------|---------|
| `NEXT_PUBLIC_VAPI_PUBLIC_KEY` | `.env.local` / Vercel | Authenticate Web SDK (public key only) |

Never commit `.env.local`. Use `.env.local.example` as a template.

### 4.2 Key code paths

| Path | Role |
|------|------|
| `app/page.tsx` | Vapi lifecycle, conversation state, controls |
| `app/components/VocaLottiePanel.tsx` | Glass shell, wordmark, status, caption |
| `app/components/VocaWaveform.tsx` | Orange/red pill waveform by state |
| `app/components/AccentPickerScreen.tsx` | First-run accent picker UI |
| `app/components/AccentSettingsModal.tsx` | Settings modal for changing accent |
| `app/hooks/useAccentPreference.ts` | localStorage persistence for accent choice |
| `app/types/voca.ts` | States, transcript guard, status copy, voice overrides |

---

## 5. Vapi assistant configuration (dashboard)

Current setup (from [Vapi Dashboard](https://dashboard.vapi.ai)):

| Setting | Value |
|---------|--------|
| **Name** | Voca |
| **First message** | “Hey! I'm Voca — I'm here 😊 What's been going on in your world today?” |
| **System prompt** | Friendly, upbeat conversational companion; natural back-and-forth like a close friend |
| **Model** | OpenAI GPT-4o (~600 ms model latency) |
| **Transcriber** | Deepgram (~100 ms) |
| **Voice provider** | Vapi (TTS) |
| **Voice (dashboard default)** | Clara (used as the baseline voice) |
| **Speed** | `1.00` (dashboard baseline for the default voice) |
| **Background sound** | Default (for web calls: use `off` unless you intentionally enable ambiance) |
| **Typical total latency** | ~1,050 ms |
| **Typical cost** | ~$0.10 / min |

Publish assistant changes in the dashboard after edits.

The web app starts calls with `ASSISTANT_ID` and applies **per-call voice overrides** based on the user’s accent selection (via `assistantOverrides.voice`).

### 5.1 Everything you can tune in the Vapi dashboard (and what it changes)

The exact panel names can vary as Vapi evolves, but the assistant configuration typically includes these categories:

1. **Assistant prompt content**
   - **First message** (what Voca says initially)
   - **System prompt** (persona, tone, conversational behavior rules)
2. **Model / reasoning**
   - **Model selection** (GPT-4o vs alternatives)
   - Any model-level instructions, guardrails, tool-use behavior
3. **Transcription (user speech → text)**
   - Transcriber provider (e.g., **Deepgram**)
   - Language/locale selection (critical for “accent of input”)
   - Endpointing / turn detection tuning (affects responsiveness and cutoffs)
4. **Voice / speech synthesis (text → audio)**
   - Voice provider (Vapi voice vs third-party providers)
   - Voice identity (Clara / Rohan / etc.)
   - Speech parameters exposed by the provider (speed, pitch, etc. when available)
   - Optional provider **fallback plan** (for reliability)
5. **Call ambiance & interaction**
   - **Background sound** (e.g., off / office / custom URL)
   - Turn-taking tuning (how quickly Voca starts/stops speaking)
6. **Runtime controls & limits**
   - **Max duration** for a call
   - Optional voicemail detection / speaking behavior (where supported)
7. **Tools & workflows**
   - Tools the model may call (calendar, email, custom integrations)
   - Hooks/workflows if your assistant uses them
8. **Observability / client messaging**
   - Which events are emitted to client/server logs
   - Optional observability plans (e.g., Langfuse where supported)

---

## 6. Visual & interaction design (auravo theme)

### 6.1 Color

| Token | Hex | Usage |
|-------|-----|--------|
| Background | `#000000` | Full viewport |
| Foreground | `#FFFFFF` | Wordmark, status, caption |
| Orange | `#FF5F1F` | Waveform bars, primary button, speaking status |
| Red | `#D22B2B` | Alternate bars, accents, errors |
| Muted text | `rgba(255,255,255,0.45)` | Hints, idle status |

### 6.2 Typography

- **Font:** Outfit (geometric, rounded feel)  
- **Style:** Lowercase labels (`voca`, `listening…`, `start`)  
- **Tracking:** Wide letter-spacing on wordmark  

### 6.3 Waveform (hero)

- Seven vertical **pill bars** + dots (brand language from auravo reference).  
- **Idle:** slow pulse (~2.8 s).  
- **Listening:** medium pulse (~1.15 s).  
- **Speaking:** fast pulse (~0.62 s), `scale(1.04)`, orange/red glow.  
- **Volume:** `volume-level` slightly scales the cluster during active call.

### 6.4 Caption

- Only the **latest final** transcript line.  
- Bottom of glass panel, gradient mask fade.  
- Cleared on `call-end`.

---

## 7. Voice design guide — pitch, rate, accent, language

This section is the practical guide for tuning **how Voca sounds**.

Current mapping:
- `american` → **Provider: Vapi**, **Voice: Clara**
- `indian` → **Provider: Vapi**, **Voice: Rohan** (slower output via code override)

### 7.1 Voice choice: Clara (American) + Rohan (Indian)

**Clara** is used for American output; **Rohan** is used for Indian output.

| Attribute | Clara (American) / Rohan (Indian) | Fit for Voca |
|-----------|------------------------------------|--------------|
| **Tone** | Warm, clear, natural (voice-dependent) | Companion experience |
| **Latency** | Vapi voice latency (provider-dependent) | Keeps total stack near ~1 s |
| **Accent character** | Provided by the voice selection | Makes output feel “native” |

**When to change voice:** If users want a different gender/tone or a different Indian/American flavor, change the voice **in the dashboard** and update the corresponding `voiceId` in `app/types/voca.ts`.

References: [Vapi Web calls](https://docs.vapi.ai/quickstart/web), [Speech configuration](https://docs.vapi.ai/customization/speech-configuration), [Voice fallback](https://docs.vapi.ai/voice-fallback-plan).

---

### 7.2 Rate (Speed) — dashboard slider “Speed”

**What it is:** Speaking **rate multiplier** relative to the voice’s natural tempo. Your dashboard shows **1.00** (neutral).

| Speed | Perceived effect | When to use for Voca |
|-------|------------------|----------------------|
| **0.85 – 0.92** | Calmer, more “therapeutic” | Meditation, sleep, anxious users |
| **0.93 – 0.98** | Relaxed friend | Long listening sessions |
| **1.00** | Natural default | **Recommended baseline** (current) |
| **1.02 – 1.08** | Slightly more energetic | Matches “upbeat” system prompt |
| **1.10+** | Rushed, less premium | Avoid for companion UX |

**Recommendation for Voca:** Keep **1.00** for American until user testing.

For Indian output, the client currently overrides to `speed: 0.9` alongside `voiceId: "Rohan"` so speech feels calmer and more natural. If you prefer a different pace, adjust:
- the dashboard speed baseline for Clara, and/or
- the code override speed for Rohan in `app/types/voca.ts`.

**Note:** Rate semantics vary by provider; on **Vapi** voices the dashboard Speed control is the primary lever. Other providers (ElevenLabs, PlayHT, etc.) expose `speed` in JSON with different ranges—see [voice fallback docs](https://docs.vapi.ai/voice-fallback-plan).

---

### 7.3 Pitch

**What it is:** How high or low the voice sounds (often expressed in **semitones** on providers that support it).

| Adjustment | Effect | Voca guidance |
|------------|--------|----------------|
| **0 (default)** | Clara’s designed pitch | **Start here** |
| **+1 to +2** | Slightly brighter / younger | Only if Clara sounds dull on your speakers |
| **-1 to -2** | Slightly warmer / calmer | Soft companion vibe |
| **Beyond ±3** | Uncanny or strained | Avoid |

**Vapi dashboard:** With **Provider: Vapi** and **Clara**, pitch may be fixed in the voice model. If **Additional Configuration** exposes pitch or emotion sliders, treat them as fine-tuning after rate is set.

**API example** (when provider supports `pitch`):

```json
{
  "voice": {
    "provider": "11labs",
    "voiceId": "<voice-id>",
    "speed": 1.0,
    "pitch": 0
  }
}
```

For Clara on Vapi provider, prefer **voice swap** over extreme pitch changes.

---

### 7.4 Accent

**What it is:** Pronunciation and phoneme style (e.g. American vs British English).

| Approach | Details |
|----------|---------|
| **Clara on Vapi** | Delivers **General American English** character—this *is* the accent; there is usually no separate “accent” dropdown for native Vapi voices. |
| **Changing accent** | Select a voice trained for that locale (e.g. British voice ID on ElevenLabs/Azure), not a generic “accent” toggle. |
| **User accent (input)** | Configure **transcriber language/locale** so user speech is understood (see §7.5). |

**Recommendation for Voca:**  
- **Output (TTS):** Clara → American English companion.  
- **Input (STT):** Deepgram `en` (or `en-US` if exposed) for US-centric users; use [multilingual / locale options](https://docs.vapi.ai/customization/speech-configuration) if you expand regions.

---

### 7.5 Language

**What it is:** Which languages the assistant **understands** (transcriber + model) and **speaks** (TTS).

| Layer | Recommended setting | Why |
|-------|---------------------|-----|
| **Transcriber (Deepgram)** | English (`en` / `en-US`) | Matches Clara + English prompts |
| **Model (GPT-4o)** | English system prompt & replies | Consistent personality |
| **Voice (Clara)** | English | TTS language matches transcript language |
| **First message & prompt** | English | Avoid mixed-language unless product is bilingual |

**Bilingual product:** Align all three layers (STT + LLM + TTS) to the same primary language; use Deepgram language packs or Azure locale for accented **input** while keeping **output** voice locale consistent.

---

### 7.6 Quick tuning checklist (dashboard)

1. Open **Assistants → Voca → Voice**.  
2. **Voice:** Clara (Vapi).  
3. **Speed:** `1.00` → adjust to `0.97` or `1.04` based on user feedback.  
4. **Background sound:** Off for web (default).  
5. **Additional configuration:** Only tweak pitch/emotion if available; change one variable at a time.  
6. **Transcriber:** Deepgram, English, low latency model.  
7. **Publish** assistant.  
8. Hard-refresh web app and run a 2-minute test call.

---

### 7.7 Recommended “personality ↔ voice” alignment

| System prompt trait | Voice parameter |
|--------------------|-----------------|
| Upbeat, friendly | Speed 1.00–1.05, Clara |
| Calm, supportive | Speed 0.95–0.98, consider softer voice |
| Professional | Different voice (e.g. Elliot), speed 0.98–1.00 |
| Playful | Speed 1.03–1.06, short first message |

Your current pairing—**upbeat prompt + Clara @ 1.00**—is a coherent default.

---

## 8. Conversation & prompt design

### 8.1 First message

> Hey! I'm Voca — I'm here 😊 What's been going on in your world today?

- Short, inviting, one open question.  
- Sets expectation: **user talks first after greeting** (assistant speaks first once).

### 8.2 System prompt (intent)

- Role: friendly conversational companion.  
- Style: natural back-and-forth, like a close friend—not a support script.  
- Avoid: long monologues, bullet-point lectures, transcript-style summaries.

### 8.3 Client caption policy

- Show **final** transcripts only (reduces flicker).  
- Do not build message history in UI (immersive voice-first).

---

## 9. Performance & reliability

| Metric | Target | Notes |
|--------|--------|-------|
| End-to-end latency | ~1 s (dashboard estimate) | Dominated by model + network |
| Time to first speech | < 2 s after **start** | Depends on cold start + mic permission |
| UI frame feel | 60 fps CSS waveform | No heavy Lottie on critical path |
| Error handling | User-visible message + reset to `ended` | Mic denied, invalid key, call failed |

### 9.1 Fallback voices

Configure in dashboard if Clara fails—pick a **similar** fallback (same language, similar tone). See [Voice fallback plan](https://docs.vapi.ai/voice-fallback-plan).

---

## 10. Security & privacy

- Use **public** API key only in the browser (`NEXT_PUBLIC_*`).  
- Never commit `.env.local`.  
- Mic access only after explicit **start**.  
- `vapi.stop()` and listener cleanup on unmount.  
- Captions are ephemeral in UI (not persisted server-side by this app).

---

## 11. Deployment

| Step | Action |
|------|--------|
| 1 | Push to GitHub |
| 2 | Import repo in Vercel (or similar) |
| 3 | Set `NEXT_PUBLIC_VAPI_PUBLIC_KEY` |
| 4 | Publish assistant in Vapi dashboard |
| 5 | Smoke test: start → speak → hear Clara → end |

---

## 12. Roadmap (optional)

- [ ] `assistantOverrides` for A/B voice speed without dashboard publish  
- [ ] Theme toggle (auravo color vs monochrome)  
- [ ] Persist nothing / optional local session notes  
- [ ] Analytics: call duration, error rate  
- [ ] Mobile Safari mic permission UX copy  

---

## 13. Related docs

- [README.md](../README.md) — setup & run locally  
- [Vapi Web SDK quickstart](https://docs.vapi.ai/quickstart/web)  
- [Vapi speech configuration](https://docs.vapi.ai/customization/speech-configuration)  
- [Vapi voice fallback](https://docs.vapi.ai/voice-fallback-plan)  

---

*Document version: 1.0 — matches assistant `4ab8a620-18df-4731-b8ab-dbcf4de73416` and web app as of May 2026.*
