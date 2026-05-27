# Voca

A premium, voice-first AI companion built with Next.js and the [Vapi Web SDK](https://docs.vapi.ai/quickstart/web). Speak naturally with Voca through your browser—no chat widget, no transcript wall.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- [@vapi-ai/web](https://www.npmjs.com/package/@vapi-ai/web)
- [lottie-react](https://www.npmjs.com/package/lottie-react)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure Vapi**

   Copy the example env file and add your Vapi **public** key:

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local`:

   ```env
   NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key_here
   ```

   Find your public key in the [Vapi Dashboard](https://dashboard.vapi.ai).

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Start a conversation**

   - Click **Start** (enabled after Lottie animations load).
   - Allow microphone access when prompted.
   - Speak with Voca; click **End** to hang up.

## Assistant

The app uses assistant ID `4ab8a620-18df-4731-b8ab-dbcf4de73416`. Change it in `app/page.tsx` if you use a different assistant.

## Design documentation

See **[docs/DESIGN.md](docs/DESIGN.md)** for the end-to-end product/architecture spec and a practical guide on **pitch, rate, accent, and language** (Clara voice on Vapi).

## Project structure

| Path | Purpose |
|------|---------|
| `app/page.tsx` | Vapi client, conversation state, Start/End controls |
| `app/components/VocaLottiePanel.tsx` | Orb, status label, caption overlay |
| `app/types/voca.ts` | Shared types and transcript helpers |
| `public/lottie/*.json` | Idle, listening, and speaking orb animations |

## Conversation states

| State | UI |
|-------|-----|
| `ended` | Idle orb, “Ready” |
| `connecting` | Idle orb, “Connecting…” |
| `listening` | Attentive pulse, “Listening…” |
| `speaking` | Energetic orb + glow, “Voca is speaking…” |

## Production build

```bash
npm run build
npm start
```

Set `NEXT_PUBLIC_VAPI_PUBLIC_KEY` in your hosting provider’s environment variables (e.g. Vercel).

## License

Private / use per your organization’s terms.
