<p align="center">
  <img src="public/brand/sapanusa-logo.png" alt="SapaNusa logo: an open book with a map of Indonesia" width="140">
</p>

<h1 align="center">SapaNusa</h1>

<p align="center">
  <strong>Learn Indonesia's regional languages through step-by-step lessons, speaking practice with AI, and games with other players.</strong>
</p>

<p align="center">
  <a href="https://sapanusa.vercel.app">Open the site</a> ·
  <a href="https://sapanusa.vercel.app/coba-adu-kosakata">Try a game without an account</a> ·
  <a href="#demo-account-for-judges">Demo account for judges</a>
</p>

Indonesia has hundreds of regional languages, but more and more young people rarely use them. SapaNusa helps them start with a greeting and work up to a conversation. Learners study vocabulary and traditional scripts, practice speaking with a mascot named **Nusa**, then use the language with other players.

SapaNusa also teaches **speech levels** (_Tingkat Tutur_), the forms a language takes depending on who you are talking to: ngoko and krama in Javanese, loma and lemes in Sundanese. A sentence that suits a friend may be impolite to an elder.

Built for the **IDN International Festival 2026** (Web Design and Development) by team Anak Sholeh from SMK Wikrama Bogor: Daniyal Hafiidz Prasetyo, Manu Caimpiyana Bhimasena, and Hannan Azizie Muharyo.

## Table of contents

- [Features](#features)
- [Available languages](#available-languages)
- [Demo account for judges](#demo-account-for-judges)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Running locally](#running-locally)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Privacy](#privacy)
- [Known limitations](#known-limitations)
- [Use of AI in development](#use-of-ai-in-development)
- [Data sources and credits](#data-sources-and-credits)

---

## Features

The site's interface is in Indonesian. This README gives each feature an English name, with the label you will see on the site in italics.

| Route                | Feature                                                                   | What it does                                                                | Account | Live                                                  |
| -------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------- | ----------------------------------------------------- |
| `/`                  | **Language map** (_Peta Bahasa Nusantara_)                                | Home page with a map of Indonesia and greetings from 20 regional languages. | No      | [Open](https://sapanusa.vercel.app/)                  |
| `/coba-adu-kosakata` | **Vocabulary Duel demo** (_Coba Adu Kosakata_)                            | A 3-question duel against Nusa.                                             | No      | [Open](https://sapanusa.vercel.app/coba-adu-kosakata) |
| `/belajar`           | **Lessons** and **scripts** (_Belajar_, _Aksara_)                         | Step-by-step lessons, spoken questions, and traditional scripts.            | Yes     | [Open](https://sapanusa.vercel.app/belajar)           |
| `/latihan-ai`        | **AI Speaking Practice** (_Latihan Bicara dengan AI_)                     | Nusa sets speaking tasks, corrects answers, and models the right sentence.  | Yes     | [Open](https://sapanusa.vercel.app/latihan-ai)        |
| `/main`              | **Vocabulary Duel** and **Roleplay Room** (_Adu Kosakata_, _Ruang Peran_) | Vocabulary duels and voice roleplay with other players.                     | Yes     | [Open](https://sapanusa.vercel.app/main)              |
| `/main/teman`        | **Friends** and **invite boards** (_Teman_, _Papan Ajakan_)               | Where players find someone to play with.                                    | Yes     | [Open](https://sapanusa.vercel.app/main/teman)        |
| `/peringkat`         | **Leaderboard** (_Papan Peringkat_)                                       | The 10 accounts with the most XP, for one language or all of them.          | Yes     | [Open](https://sapanusa.vercel.app/peringkat)         |
| `/profil`            | **Profile** (_Profil_)                                                    | Levels, badges, history, reports, and settings.                             | Yes     | [Open](https://sapanusa.vercel.app/profil)            |
| `/kebijakan-privasi` | **Privacy policy** (_Kebijakan Privasi_)                                  | What data is stored, explained by Nusa.                                     | No      | [Open](https://sapanusa.vercel.app/kebijakan-privasi) |

The layout works from 360 px wide up to full desktop. Every flow can be used with a keyboard, the map has a non-map alternative for screen readers, and animations follow the `prefers-reduced-motion` setting.

### Language map

Pick a region on the map to read its greeting, see what it means, and hear examples of its speech levels. Languages with their own script, such as Javanese, Sundanese, and Balinese, also show a sample of it. Nusa's traditional outfit changes with the region.

### Sign-up and onboarding

Users sign up with email or Google, then complete three steps: where they are from, which regional languages they already speak and how fluently, and which language they want to learn. Nusa reacts to each choice. A short tour then introduces the Learn, Play, and Profile pages.

### Lessons

- **3 units per language,** each with four lessons and a unit test. Passing the test with at least 80% unlocks the next unit.
- **An explanation before the questions** covers vocabulary, example sentences, and notes on culture or speech levels.
- **Four question types:** multiple choice, word ordering, fill in the blank, and spoken questions.
- **Spoken questions are checked word by word.** Speech is transcribed and compared with the target sentence, then each word is marked as correct or needing another try. Learners get three attempts.
- **Script lessons** (_Belajar Aksara_) are a separate track for Javanese script (5 units) and Sundanese script (4 units). Characters the learner has studied are added to an on-screen keyboard, which they use to write answers.

### AI Speaking Practice

Each session has five speaking tasks on a topic the learner picks, such as describing this morning's breakfast. Learners can hold a button to talk, or type instead.

1. The learner answers freely in the regional language.
2. The AI judges the answer and picks at most two of the most important mistakes.
3. If there is a mistake, Nusa says the correct sentence and asks the learner to repeat it.
4. The repetition is scored by word matching, not by AI, so the result is consistent.
5. The session ends with a correction report.

Speech that is too quiet or unclear is not counted as a mistake. Nusa asks the learner to say it again. The reasoning behind this design is in [ADR 0008](docs/adr/0008-latihan-bicara-dinilai-lewat-contoh-benar.md).

### Vocabulary Duel

A live one-on-one vocabulary duel. Each player starts with 100 health. The first to answer correctly takes 20 health from the opponent. A match lasts at most 15 rounds, with 10 seconds per round.

- Players join with a 6-character room code or a link from a friend.
- A practice bot is available for players on their own. It gets faster and more accurate as the player's level rises.
- The server checks answers and decides the winner, not the player's device.
- Unlocks after 2 completed lessons in that language.

The no-account demo at `/coba-adu-kosakata` offers 20 regional languages. It can be played once per browser session, and the score is not saved.

### Roleplay Room

Two players act out a situation from a roleplay card, such as buying food at a stall or haggling at the market, over a 5-minute voice call. The camera is optional and off when the session starts.

- **Matchmaking pairs players of similar level.** The gap is at most 2 levels at first. After 30 seconds, players are offered a wider search of up to 5 levels.
- **Three goals** on each card are ticked off automatically when their key phrases are spoken.
- **Warnings** appear when a player is silent for 20 seconds, goes off topic, or swears. The third warning ends the session.
- **A correction report** shows the score, the sentences to improve, and a rating from the other player. Only its owner can see it.
- **Solo practice mode** (_Mode Latihan Solo_) lets a player do the roleplay with Nusa as the partner.
- Unlocks after 3 completed lessons in that language.

### Friends and game invites

Users can add friends, invite them to play, and share a personal link that brings new people to SapaNusa. The language groups and the global board only show invite cards with ready-made phrases in a regional language. We left out free-text chat on purpose, because our users are students and we have no moderators. The reasoning is in [ADR 0007](docs/adr/0007-papan-ajakan-tanpa-teks-bebas.md).

### XP, levels, and badges

XP is tracked per language and determines the learner's level.

| Activity                                             | XP                              |
| ---------------------------------------------------- | ------------------------------- |
| Lesson or unit test, first completion only           | 20, plus 10 for a perfect score |
| Winning a Vocabulary Duel                            | 15                              |
| Losing or drawing a Vocabulary Duel                  | 5                               |
| AI Speaking Practice, with at least 3 tasks finished | 15                              |
| Completed Roleplay Room session                      | 25                              |

Each language has five badges: _Tunas_ (Sprout, 100 XP), _Penjelajah_ (Explorer, 500), _Pencerita_ (Storyteller, 1,500), _Duta_ (Ambassador, 3,000), and _Pusaka_ (Heirloom, 6,000). A daily streak grows with every consecutive day the user earns XP. Badges, unit test medals, and duel results can be saved as images to share.

---

## Available languages

| Coverage        | Languages                                                                                                                                         | What you can use                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Full            | Javanese, Sundanese                                                                                                                               | Every feature                                                        |
| Vocabulary only | Acehnese, Ambonese, Balinese, Banjar, Batak, Betawi, Bugis, Dayak, Kaili, Kupang, Kutai, Lampung, Manado, Malay, Minang, Palembang, Papuan, Sasak | Greetings and speech levels on the map, and the Vocabulary Duel demo |

---

## Demo account for judges

|          |                                                                |
| -------- | -------------------------------------------------------------- |
| Sign in  | [sapanusa.vercel.app/masuk](https://sapanusa.vercel.app/masuk) |
| Email    | `demo@sapanusa.id`                                             |
| Password | `sapanusa123`                                                  |

This account has finished onboarding, is learning Sundanese and Javanese, and has completed the first unit of both. Vocabulary Duel and Roleplay Room are unlocked for both languages.

**A suggested order for trying things out:**

1. Open the [home page](https://sapanusa.vercel.app/) and pick a few regions on the map.
2. Play the [Vocabulary Duel demo](https://sapanusa.vercel.app/coba-adu-kosakata) without an account.
3. Sign in with the demo account and do a lesson at `/belajar`.
4. Try AI Speaking Practice at `/latihan-ai`. Allow the microphone, or choose to type.
5. Go to `/main` for the Roleplay Room. A paired session needs two accounts in two browsers. If you are on your own, choose _Mode Latihan Solo_.

To see onboarding, create a new account on the [sign-up page](https://sapanusa.vercel.app/daftar).

---

## Tech stack

| Area           | What we use                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| Framework      | Next.js 16.5 (App Router, Server Actions), React 19.3, TypeScript                                            |
| UI             | Tailwind CSS 4, `lucide-react` icons, Baloo 2 and Plus Jakarta Sans fonts, Noto Sans for traditional scripts |
| Data           | Supabase (Auth, PostgreSQL, Realtime, Storage), Drizzle ORM                                                  |
| Validation     | Zod 4 for forms, Server Actions, APIs, and AI output                                                         |
| AI replies     | Vercel AI SDK with DeepSeek through Netra                                                                    |
| Speech to text | Groq, `whisper-large-v3-turbo` model                                                                         |
| Text to speech | Deepgram Flux, with a choice of two voices, Rizky or Dewi                                                    |
| Voice calls    | LiveKit Cloud                                                                                                |
| Testing        | Vitest for core logic, Playwright for browser flows at 360 px and 1280 px                                    |
| Code quality   | ESLint, Prettier, and GitHub Actions                                                                         |
| Hosting        | Vercel                                                                                                       |

### How it works

```mermaid
flowchart LR
    Browser["Browser<br/>React"] --> Server["Next.js server<br/>on Vercel"]
    Server --> DB[("Supabase<br/>PostgreSQL and Storage")]
    Server --> Groq["Groq<br/>speech to text"]
    Server --> Netra["Netra, DeepSeek<br/>replies and corrections"]
    Server --> Deepgram["Deepgram<br/>Nusa's voice"]
    Server -- "game events" --> Realtime["Supabase Realtime"]
    Realtime --> Browser
    Browser <-- "voice and camera" --> LiveKit["LiveKit"]
```

- **Secret keys stay on the server.** The browser never receives the Groq, Netra, or Deepgram keys, or the Supabase secret key.
- **Application data is only read and written through the server.** Row Level Security is on with no policies for the application tables, so direct requests from the browser are rejected ([ADR 0002](docs/adr/0002-akses-data-hanya-lewat-server.md)).
- **Game events are sent by the server,** so players cannot forge them.
- **Learning content lives in the code,** not in the database, so every change is tracked in git and validated by tests ([ADR 0001](docs/adr/0001-materi-disimpan-di-kode.md)).

### Main API endpoints

| Endpoint                               | Purpose                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------------- |
| `POST /api/transcribe`                 | Turns a voice recording into text.                                                  |
| `POST /api/tts`                        | Generates Nusa's voice.                                                             |
| `POST /api/ai/tutor-turn`              | One AI Speaking Practice turn: Nusa's reply, the verdict, and the correct sentence. |
| `POST /api/ai/chat`, `/api/ai/correct` | Nusa's replies and corrections in solo roleplay practice.                           |
| `POST /api/ai/topic-check`             | Checks whether a Roleplay Room conversation is still on topic.                      |
| `POST /api/duel/[code]/...`            | Start, answer, next round, bot answer, and forfeit in Vocabulary Duel.              |
| `POST` and `DELETE /api/matchmaking`   | Searches for a Roleplay Room partner, or cancels the search.                        |
| `POST /api/roleplay/[code]/...`        | Saves transcript chunks and finishes the session.                                   |
| `POST /api/livekit/token`              | Issues a call token to players in that room.                                        |

---

## Project structure

Page folders use Indonesian names so the URLs read naturally. File, function, and variable names are in English.

```
app/                 Pages, Server Actions, and APIs (Next.js App Router)
  (app)/               Lessons, Play, Friends, Leaderboard, and Profile
  (auth)/              Sign-in, sign-up, and Google sign-in
  latihan-ai/          AI Speaking Practice
  main/                Vocabulary Duel and Roleplay Room screens
  api/                 Endpoints for speech, AI, and games
components/          UI components, grouped by feature
hooks/               Shared React hooks
lib/                 Business logic
  db/                  Database access and lesson content
  game/                Vocabulary Duel and Roleplay Room rules
  tutor/, ai/          Speaking practice flow, prompts, and AI model
  speech/              Transcription, voice, and word matching
  aksara/              Script lessons and questions
  validators/          Zod schemas
drizzle/             Database migrations
public/              Images, audio, maps, and Nusa assets
scripts/             Scripts for the map, Nusa assets, and demo account
tests/               Unit tests (Vitest) and e2e tests (Playwright)
docs/                PRD, technical spec, and ADRs
```

Components only handle presentation. Business logic lives in `lib/`, and database access lives only in `lib/db/`.

---

## Running locally

You need **Node.js 24**, the same version used by Vercel and CI, and a Supabase project.

1. Get the code and install the dependencies.

   ```bash
   git clone https://github.com/Daniyal-Creator/SapaNusa.git
   cd SapaNusa
   npm install
   ```

2. Copy `.env.example` to `.env.local`, then fill in the [environment variables](#environment-variables).

   ```bash
   cp .env.example .env.local
   ```

3. Create the database tables, then start the app.

   ```bash
   npm run db:migrate
   npm run dev
   ```

Open <http://localhost:3000>.

### Environment variables

| Variable                                                           | Used for                                             |
| ------------------------------------------------------------------ | ---------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase client                                      |
| `SUPABASE_SECRET_KEY`                                              | Supabase access from the server                      |
| `DATABASE_URL`                                                     | Database for the app (transaction pooler, port 6543) |
| `DATABASE_MIGRATION_URL`                                           | Database for migrations (session pooler, port 5432)  |
| `GROQ_API_KEY`                                                     | Speech to text                                       |
| `DEEPGRAM_API_KEY`                                                 | Nusa's voice                                         |
| `NETRA_API_KEY`, `AI_MODEL_ID`                                     | AI replies and corrections                           |
| `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` | Roleplay Room calls                                  |

Variables that start with `NEXT_PUBLIC_` are sent to the browser, so never use that prefix for a secret key. The `.env.local` file is not committed to the repo.

### Commands

| Command                           | Purpose                                              |
| --------------------------------- | ---------------------------------------------------- |
| `npm run dev`                     | Start the development server                         |
| `npm run build`, then `npm start` | Create and run a production build                    |
| `npm run lint`                    | Check the code with ESLint                           |
| `npm run format`                  | Format the code with Prettier                        |
| `npm run format:check`            | Check formatting without changing files              |
| `npm run typecheck`               | Check TypeScript types                               |
| `npm test`                        | Run the unit tests                                   |
| `npm run test:e2e`                | Run the browser tests                                |
| `npm run db:generate`             | Create a migration after changing `lib/db/schema.ts` |
| `npm run db:migrate`              | Apply migrations to Supabase                         |
| `npm run demo:setup`              | Create or reset the demo account for judges          |

<details>
<summary><strong>Setting up Google sign-in</strong></summary>

This needs no extra environment variables. The callback address is built from the domain the app runs on.

1. In Google Cloud Console, open Google Auth Platform:
   - Branding: fill in the app name and support email. A logo triggers Google verification, so skip it unless you need one.
   - Audience: choose External. While the status is Testing, add the Gmail address of everyone who will try it to Test users.
   - Data Access: select the `openid`, `.../auth/userinfo.email`, and `.../auth/userinfo.profile` scopes.
   - Clients: create a Web application with `http://localhost:3000` as an Authorized JavaScript origin and `https://<project>.supabase.co/auth/v1/callback` as an Authorized redirect URI.
2. In Supabase, open Authentication:
   - Sign In / Providers: enable Google, then enter the Client ID and Client Secret from step 1.
   - URL Configuration: set Site URL to `http://localhost:3000` and add `http://localhost:3000/**` to Redirect URLs.

To confirm the provider is active, request `https://<project>.supabase.co/auth/v1/settings` with an `apikey` header containing the publishable key. The value of `external.google` should be `true`.

For production:

- In Supabase, change Site URL to the production URL and add `https://<production-url>/masuk/google` to Redirect URLs. Without this, Supabase sends users to localhost.
- In Google Auth Platform, fill in the home page, privacy policy link, and Authorized domains, then publish until the status is In production. Without this, Google rejects any email that is not in Test users.

</details>

<details>
<summary><strong>Running the e2e tests</strong></summary>

`npm run test:e2e` uses the Supabase project from `.env.local` and deletes its test accounts (`@sapanusa.test`) when it finishes. It does not call paid services:

- The test server runs without the Groq, Deepgram, and Netra keys. Stop any running `npm run dev` first, because Playwright reuses an existing server along with its keys.
- Routes that use those services are intercepted in the browser by `tests/e2e/service-mocks.ts`, including the LiveKit token.
- Chromium's fake microphone plays `tests/e2e/fixtures/fake-speech.wav`.

The e2e tests do not run in CI because they need real service keys.

</details>

---

## Deployment

The site runs on Vercel at <https://sapanusa.vercel.app>. Every change merged into `main` is deployed to production right away.

`main` only changes through pull requests. GitHub Actions runs ESLint, Prettier, type checking, unit tests, and a build, and also checks the pull request's title and description. The full rules for branches, commits, and merging are in [CONTRIBUTING.md](CONTRIBUTING.md).

Database migrations do not run on deploy. Run `npm run db:migrate` before merging code that depends on them into `main`.

---

## Documentation

These documents are written in Indonesian.

| Document                               | Contents                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| [docs/prd.md](docs/prd.md)             | Product requirements and scope                                               |
| [docs/tech-spec.md](docs/tech-spec.md) | Planned architecture, database, API, and code standards                      |
| [docs/adr/](docs/adr)                  | Architecture decisions and their reasons, including changes to the tech spec |
| [CONTEXT.md](CONTEXT.md)               | Definitions of the terms used in the product and the code                    |
| [CONTRIBUTING.md](CONTRIBUTING.md)     | Team workflow                                                                |

---

## Privacy

- Voice recordings are only sent to be transcribed and are not stored. Roleplay Room calls are not recorded.
- Profile photos are kept in a private bucket and served through short-lived links ([ADR 0006](docs/adr/0006-foto-profil-di-bucket-privat.md)).
- Email addresses never appear on public profiles.
- There are no ads, and user data is not sold.

The full explanation for users is in the [privacy policy](https://sapanusa.vercel.app/kebijakan-privasi) (in Indonesian).

---

## Known limitations

- **Nusa speaks with an Indonesian voice.** Distinctive sounds such as the Sundanese "eu" or the Javanese "é/è" are not always accurate ([ADR 0003](docs/adr/0003-suara-nusa-memakai-deepgram-flux.md)).
- **Pronunciation is checked by word, not by sound.** A slightly wrong sound goes unnoticed if the word is still recognized.
- **The learning content still needs review by native speakers,** including example sentences, script explanations, and invite phrases.
- **Duels against other players are only available in Javanese and Sundanese so far.** The other eighteen languages are only in the demo.

---

## Use of AI in development

**Code and documents.** The code, tests, and technical documents were written with the help of **Claude Code** (Anthropic) as a programming assistant. AI also helped turn the province boundary data into a lightweight map. The interface mockups were designed together with **Claude**.

**Nusa artwork.** The following assets were made with an AI image generator, using the team's own Nusa artwork as a reference:

- Nusa in Sundanese pangsi and iket (`public/nusa/sunda-rig/`), assembled from separate image pieces so it can move.
- Regional outfits (`public/nusa/costumes/`): Betawi, Batak Toba, Bali, Melayu, Minang, Palembang, and Sasak, each drawn in three full expressions.
- Jointed regional outfits in the same folder: Aceh, Lampung, Central Java, DI Yogyakarta, East Java, Banten, Gorontalo, West Sulawesi, Southeast Sulawesi, North Kalimantan, North Maluku, Ambon, Banjar, Bugis, Dayak, Kaili, Kutai, Manado, NTT (East Nusa Tenggara), and Papua.

Cleaning up the pieces, assembling the joints, fitting the expressions, converting to WebP, and animating them were done with the help of Claude Code.

**Video.** The Vocabulary Duel clip on the home page was made with [Remotion](https://www.remotion.dev/), and its animation code was written with the help of Claude Code. Remotion is free for individuals and teams of up to 3 people ([license](https://www.remotion.dev/license)).

**The team's role.** The team made the product decisions, reviewed the results in the browser, and did the final checks.

**AI inside the product.** DeepSeek, through Netra, writes the replies and corrections in AI Speaking Practice and solo roleplay practice, the corrections in correction reports, and the Roleplay Room topic checks. Whisper on Groq turns speech into text, and Deepgram Flux generates Nusa's voice.

---

## Data sources and credits

- **Province boundaries:** [geoBoundaries](https://www.geoboundaries.org/) gbOpen IDN ADM1 (2017), from © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The data was simplified with `scripts/build-province-map.mts` into `public/maps/indonesia-provinces.json`. Attribution also appears below every map.
- **List of provinces, regencies, and cities:** Ministry of Home Affairs region codes from [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah), MIT license, copied into `lib/regions/regencies.ts`.
- **Lessons, vocabulary, and roleplay cards:** created by the team, stored in `lib/`.
- **Music and sound effects:** generated from waveform formulas, with no third-party audio samples. This applies to the Vocabulary Duel video and to the background music and sound effects in the app.
