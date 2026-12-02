# AI English Tutor

A voice-first English tutor for Georgian speakers, powered by **Gemini**.

Instead of another chat window, the app behaves like a phone call: pick a teacher and a level, press *Start call*, and speak. The tutor replies with natural speech, corrects your grammar, and scores your pronunciation — while a structured curriculum keeps the lessons moving.

## Highlights

- **Three AI teachers** with distinct accents and personalities, each with an animated avatar and a live audio waveform.
- **Structured curriculum** — levels from beginner to proficiency, split into units with vocabulary, grammar focus, and interactive tasks.
- **Speech recognition** — the browser's Web Speech API captures what you say, with transcript de-duplication for interim results.
- **Speech synthesis** — teacher replies are spoken back with a selectable voice.
- **Grammar feedback** — Gemini returns a corrected version of your sentence plus an explanation, rendered side by side with what you actually said.
- **Vocabulary tools** — personal dictionary, flashcards, and a mixed-format quiz with scoring.
- **Progress tracking** — XP, streak, completed units, exercise coverage, and vocabulary mastery.

## How it works

```
microphone ──► Web Speech API ──► transcript
                                      │
                                      ▼
                         POST /api/chat (Express)
                                      │
                                      ▼
                     Gemini + function calling
                     ├── reply text
                     ├── corrected sentence
                     ├── pronunciation hint (Georgian phonetics)
                     └── follow-up task
                                      │
                                      ▼
                        speech synthesis ──► audio
```

The server keeps the Gemini key out of the browser and uses structured output (function calling / response schema) so the UI always receives a predictable object.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript, Vite, Tailwind CSS, Motion |
| AI | Google Gemini via `@google/genai` |
| Server | Express (TypeScript) |
| Voice | Web Speech API (recognition) + Speech Synthesis |
| Icons | lucide-react |

## Getting started

```bash
npm install
npm run dev
```

The dev server runs the Vite frontend and the Express API together.

## Environment variables

Copy `.env.example` to `.env.local` and add your key:

```bash
GEMINI_API_KEY=your_key_here
APP_URL=http://localhost:3000
```

Get a key from [Google AI Studio](https://aistudio.google.com/apikey).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the app locally |
| `npm run build` | Production build |
| `npm start` | Run the production server |
| `npm run lint` | Lint |
| `npm run clean` | Clean build output |

## Project structure

```
server.ts              Express API: Gemini chat, structured feedback, TTS hooks
src/
  App.tsx              call screen, lesson flow, vocabulary and quiz UI
  components/
    TeacherAvatar.tsx  animated teacher avatar
    AudioWaveform.tsx  live microphone waveform
  data/curriculum.ts   levels, units, vocabulary, teachers
  types.ts             shared domain types
```

## Notes

- Speech recognition uses the Web Speech API, so Chrome/Edge give the best experience.
- The interface is bilingual (Georgian + English) because the target learner is a Georgian speaker; code and docs are in English.
