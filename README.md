# LinguaPro — Language Learning Platform

A modern, English-learning platform for Iranian school students (grades 7–9),
teachers, and general learners. Built with **Next.js 16 (App Router)**,
**React 19**, **Tailwind CSS 4**, and **Turbo**.

> This project ships as a **static export** for GitHub Pages and as a
> **Node server build** for Render (classroom API). See *Deployment* below.

## Getting Started

```bash
npm install
npm run dev
```

Open <http://localhost:3000/english-learning-project/> (the app runs under
the `/english-learning-project` base path).

## Scripts

| Command              | Purpose                                                        |
| -------------------- | -------------------------------------------------------------- |
| `npm run dev`        | Local development server.                                      |
| `npm run build`      | Generic build (honors `REACT_APP_RENDER`).                    |
| `npm run build:static` | **GitHub Pages** build: static export, API routes excluded, then restored. |
| `npm run lint`       | ESLint over `src`.                                             |

### Two build targets

* **GitHub Pages (static)** — `npm run build:static` moves `src/app/api`
  out of the way, runs `next build` with `output: "export"`, and restores the
  API folder. The classroom front-end points its API base URL at the Render
  server, so the static site still works.
* **Render (server)** — set `REACT_APP_RENDER=true` before `npm run build`.
  This skips `output: "export"` so the two LiveKit classroom API routes are
  compiled and served by the Node runtime.

Do **not** deploy or change Render / Cloudflare / GitHub settings from the
repo; those live in the hosting dashboards.

## Feature Map

- **Home** — dashboard, learning path, daily practice, rewards.
- **Vocabulary** — searchable word bank with save/learn + TTS.
- **Grammar** — three *independent* systems (see below).
- **Listening / Reading / Writing / Speaking / Conversation** — skill labs.
- **Games** — LEXIverse arcade, warm-up tests, standalone 3D game.
- **Graphic 3D Game** (`/gamsgrafic`) — "English Quest: Lost Worlds", a
  self-contained WebGL game wrapped in a Next.js page with iframe.
- **Warm-up Tests** — per-skill quizzes feeding the daily league.
- **Account & League** — optional email accounts, guest coins, daily leaderboards.
- **Classroom** — LiveKit video/audio with teacher moderation (Render API).
- **Online Exams** (`/online-exam`) — teachers author real exams (13 question
  types incl. dictation, listening, essay, word-order), share a private
  guess-proof link, students take it in a full-screen runner with
  shuffle/anti-cheat, and teachers review per-student answers, grade essays
  manually, and export CSV. See *Online exam system* below.
- **Teacher Library** (`/teacher-book`) — smart book reader with 3D page-turning
  and a teacher presentation panel (key `E`).

## Teacher book: what's available (honest status)

- **Real official textbooks.** The six PDFs in `public/books/` are the genuine
  printed Iranian English textbooks (grades 7/8/9, student book + workbook),
  verified page-by-page. `book-library-data.ts` now labels them accurately
  (title, grade, print year, ISBN, publisher) and ships **generated cover art**
  in `public/books/covers/` built from that verified metadata — no fake
  "Prospect" collage covers.
- **Professional reader.** 3D page flip, mouse/touch/keyboard navigation,
  zoom, fullscreen, "go to page", and **resume-from-last-page**
  (localStorage).
- **Text-to-speech.** A floating toolbar reads your current text selection
  aloud (word/sentence/paragraph/question) with pause/resume/stop + speed.
- **Word lookup.** Tap any English word in the page text layer to open a panel
  with Persian meaning, phonetic, part of speech, level and an example, all from
  the bundled MIT Openjam dataset (5000+ words). Words not in the dataset are
  honestly marked "no entry" — nothing is fabricated.
- **Teacher annotation.** A canvas overlay (pen / highlight / eraser / text
  stamp, color, width, undo/redo, clear, show/hide, PNG export) is auto-saved
  **per teacher + per page** so different teachers' notes never mix.
- **Presentation & answer-key mode.** Key `E` opens the slide-based teaching
  panel. Teachers can author teaching notes *and* a per-question answer key
  (question / answer / step-by-step) which is then replayed PPT-style. Unauthored
  pages are clearly flagged "needs authoring" — the app never invents answers.

## Grammar: three separate systems (do NOT merge)

1. **School grammar** (`/grammar`) — grades 7/8/9 curriculum, embedded
   `grammarino-plus.html` (game-based).
2. **Stage-based grammar games** (`/games/writing/grammar`) — the
   `Grammarino PLUS` game/missions.
3. **Stage-based general grammar learning** (`/grammar/learn`) — a fully
   independent, book-free CEFR curriculum (A1 → C1) with lessons, exercises,
   quizzes, progress tracking, and prerequisite locking. No dependency on
   school textbooks or Prospect books.

They are intentionally distinct and must remain so.

## Teacher Book Reader

The reader (`src/app/teacher-book/book-reader.tsx`) uses `react-pdf` with a
local `public/pdf.worker.min.mjs`. Keyboard: `←/→` flip, `+/-` zoom,
`Esc` close, `E` toggles the **teacher presentation panel** (teaching notes,
slideshow, English read-aloud with pause/resume/speed). Page-turning is a
realistic 3D CSS flip. PDFs live in `public/books/`.

## External service dependencies

- **LiveKit** (`livekit-client`, `livekit-server-sdk`) — real-time classroom.
  Configured via env vars `LIVEKIT_URL`, `LIVEKIT_API_KEY`,
  `LIVEKIT_API_SECRET`, `CLASSROOM_TEACHER_CODE` (see `.env.local`).
- **Render** — serves the two classroom API routes
  (`/api/classroom/token`, `/api/classroom/moderate`).
- **Cloudflare** (optional) — CDN / caching for the static GitHub Pages
  deployment. Not required for the app to build.

Secrets are read from the environment only; nothing is hard-coded into the
frontend bundle.

- **Cloudflare** — serves the static GitHub Pages build and also hosts the
  **Three.js (WebGL) game** at `public/gamsgrafic/game.html` via CDN
  (`cdnjs.cloudflare.com/ajax/libs/three.js/r128`). The 3D game therefore needs
  internet access to load its engine; it is a separate, standalone static game.

## Teacher book: features added in this pass

- **Real book library** (`/teacher-book`): six verified official textbooks
  (grades 7/8/9, student + workbook) with generated cover art
  (`public/books/covers/*.png`), edition/ISBN/publisher metadata, student vs.
  workbook separation, and honest "unavailable" status when a file is missing.
- **Professional reader** (3D page turn, zoom, fullscreen, page jump,
  last-page resume) plus:
  - **Text-to-speech** toolbar — read the selected text/sentence/whole lesson
    aloud (English) with speed control (browser `speechSynthesis`).
  - **Word lookup** — click/tap an English word in the page text to see its
    Persian meaning, phonetic, part of speech, example and translation, from the
    bundled MIT Openjam dataset (5000+ words, `src/lib/vocabulary-index.ts`).
    Unknown words are marked "no entry" — never fabricated.
  - **Teacher annotation** (`AnnotationOverlay`) — pen/highlight/eraser/text on
    the page with color/width/undo/redo/clear, auto-saved **per user + page**.
  - **Presentation / workbook mode** — slide-style teaching notes plus a
    question/answer/steps answer-key (key `E`), with read-aloud controls.
- **Graphic 3D game** (`/gamsgrafic`): standalone Three.js game wrapped in a
  full-viewport iframe with a real browser-fullscreen toggle (⛶ / Esc).

## Online exam system

The online-exam module (`src/app/online-exam`, `src/lib/exam`) is a **client-side
system** that works on the static GitHub Pages export (no server needed) and on
Render. It uses `localStorage` for persistence, so state is per-browser.

- **Teacher authoring** (`teacher-panel.tsx`): create/edit/delete exams;
  13 question types (choice, true/false, short answer, essay, fill-in-the-blank,
  word-order, matching, image, audio, dictation, reading, listening,
  composition). Unlimited questions. Each exam gets a guess-proof 20-hex-char id.
- **Share link**: `/online-exam/<exam-id>` — copyable. Optional password and
  start/end window; the link can be deactivated.
- **Dictation**: the source text is **never shown to students**. They hear
  TTS playback (repeats / speed / gap configurable), type what they hear, and the
  answer is graded by a Levenshtein distance in the engine.
- **Student runner** (`student-runner.tsx`): full-screen, single-question flow,
  progress bar, countdown timer, flag/return-to-review, autosave. Questions and
  choices are **shuffled per student** (deterministic per student id). Answer
  keys live only in the engine (`exam-engine.ts`), not shipped to the student
  client.
- **Anti-cheat**: tab-switch/blur is logged; the count of exits is visible to
  the teacher in the results panel. Final grading happens **server-side of the
  engine** (`gradeExam`) — not by the student's own code.
- **Results / CSV** (`ResultsView.tsx`, `SubDetail.tsx`): per-student answers,
  manual grading of essays/dictation, class statistics, and a **CSV export**
  button.
- **Engine** (`src/lib/exam/exam-engine.ts`): pure, testable logic — shuffling,
  dictation diff, answer normalization, grading with optional negative marking.

## Graphic 3D game — hydration-safe embedding

`/gamsgrafic` wraps the standalone Three.js game
(`public/gamsgrafic/game.html`) in an iframe. The `src` is a **single
compile-time constant** (`GAME_SRC`) so the SSR HTML and the client's first
render are byte-identical — no `window` on initial paint, no attribute
mismatch, no 404. A 15-second watchdog shows a retryable "game failed to
load" banner if the CDN is slow. Full-screen toggle + `Esc` + a quality
selector (low/med/high) for low-power devices.

## Backups

Versioned backups live in `backups/`. Key ones:

- `backups/pre-upgrade-20261128-143756` — state before the premium upgrade.
- `backups/final-upgrade-20261210-133739` — state after the premium upgrade.
- `backups/gamsgrafic-fix-20261210-142754` — before the gamsgrafic 404 fix.
- `backups/final-complete-20261211-124620` — final state with all features.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [react-pdf](https://pdfjs.github.io/react-pdf/)

## SMS password recovery

The account page (`/account`) includes a **Bازیابی با پیامک** (SMS recovery) tab for resetting a forgotten password. It is provider-agnostic and **defaults to a local "log" provider** so no paid service is activated unless the owner explicitly configures one via env vars:

| Env var | Purpose |
|---------|---------|
| `LPSMS_PROVIDER` | `log` (default, no real SMS) · `infobip` · `arazoo` · `twilio` · `vonage` |
| `LPSMS_INFOBIP_URL` / `LPSMS_INFOBIP_USER` / `LPSMS_INFOBIP_PASS` | Infobip gateway |
| `LPSMS_ARAZOO_USER` / `LPSMS_ARAZOO_PASS` | Arazoo Iranian gateway |
| `LPSMS_TWILIO_ACCOUNT` / `LPSMS_TWILIO_TOKEN` / `LPSMS_TWILIO_FROM` | Twilio |
| `LPSMS_VONAGE_KEY` / `LPSMS_VONAGE_SECRET` | Vonage/Nexmo |

Codes are 6-digit, hashed server-side (SHA-256), TTL 10 min, max 5 attempts, rate-limited to 3 sends/phone/minute. These API routes only run on the **Render** server build (the GitHub Pages static export excludes all `/api/*`), so a live SMS flow requires the Render deployment. In `log` mode the generated code is returned to the client in `devCode` so the flow can be tested without spending on a real SMS. **No paid provider is ever enabled silently** — each requires its own explicit env configuration.
