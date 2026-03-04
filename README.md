# Offerloop Marketing Agent Dashboard

Command center for the 16-agent AI marketing system. Used by Offerloop founders (Nick, Sid, Rylan) to direct, monitor, and receive reports from Claude-powered marketing subagents.

## Stack

- **Next.js 14** (App Router), TypeScript, Tailwind CSS
- **Firebase** Firestore + Auth (separate project from main Offerloop)
- **Anthropic** Claude API via `/api/chat` and `/api/reports`

## Setup

1. **Install**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.local.example` to `.env.local` and set:

   - `ANTHROPIC_API_KEY` — from Anthropic console
   - `NEXT_PUBLIC_FIREBASE_*` — from a **new** Firebase project (not the main Offerloop app)

3. **Firestore**

   In the Firebase console for your dashboard project, create Firestore and enable these collections (they will be created on first use or when you run the seed):

   - `conversations`, `content`, `calendar`, `funnel_metrics`, `reports`, `activity`, `metrics`, `agents`, `usage`, `shared_context`

4. **Seed data (optional)**

   Visit `http://localhost:3000/api/seed` (with dev server running) to populate sample metrics, content, calendar events, activity, and reports.

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

- **Overview** — Key metrics, agent grid, recent activity, quick actions
- **Orchestrator** — Full-page chat with context panel (priorities, calendar, weekly briefing)
- **Channels / [agentId]** — Content queue, funnel metrics, agent chat per channel
- **Calendar** — Monthly content calendar; click a day to add an event
- **Reports** — Generate weekly/monthly reports; view past reports
- **Analytics** — Funnel and channel performance
- **Settings** — Agent toggles, top-level metrics input, team, API info, seed link

## Skill files

Chat and report APIs load skill files from `src/data/skill-files/`. To use your own versions from `~/Desktop/offerloop-marketing-agents/`, copy them into that directory (or add a sync step in Settings later).

## Build

```bash
npm run build
npm start
```
