# ResuFit: High-Level Design (HLD)

This document describes the main parts of ResuFit and how they work together. Requirements are in [PRD.md](PRD.md); module-level detail is in [LLD.md](LLD.md).

## 1. System overview

ResuFit is a Next.js 16 web app deployed on Vercel. It has three layers:

1. **The browser:** React pages, the app shell and all saved user data (`localStorage`).
2. **The Next.js server on Vercel:** the auth proxy, file parsing and API routes that call the AI and run scoring.
3. **External services:** Supabase Auth for accounts and Google Gemini (or a local Ollama in development) for language tasks.

```
┌───────────────────────────── Browser ─────────────────────────────┐
│  Pages (App Router, React 19)   App shell (masthead + tabs)       │
│  localStorage: history · tracker · learning · resume drafts       │
│  Service worker (offline page, installable PWA)                   │
└───────────────┬───────────────────────────────────────▲───────────┘
                │ HTTPS (JSON / multipart)              │ JSON
┌───────────────▼───────────────────────────────────────┴───────────┐
│                     Next.js server (Vercel)                       │
│  proxy.ts ── checks the Supabase session on every request         │
│                                                                   │
│  /api/resume ── PDF/DOCX → text (pdf-parse, mammoth)              │
│  /api/extract ── AI extraction ──┐                                │
│  /api/analyze ── score + ATS ────┤                                │
│  /api/rewrite, /api/cover-letter,├──► AI client ──► cache ──┐     │
│  /api/interview-prep, /api/compare                          │     │
│  Deterministic core: matching/score, skills, ats, guards    │     │
└───────────────┬─────────────────────────────────────────────┼─────┘
                │                                             │
       ┌────────▼────────┐                     ┌──────────────▼──────────┐
       │  Supabase Auth  │                     │ Google Gemini (prod)    │
       │  users, sessions│                     │ Ollama (local dev)      │
       └─────────────────┘                     └─────────────────────────┘
```

## 2. Components

| Component | Responsibility | Location |
| --- | --- | --- |
| **Pages** | Landing, auth pages, Home, Analyze, Compare, History, Resume builder, Learn, Tracker, Your data, Offline | `app/*/page.tsx` |
| **App shell** | Masthead, the Home, Analyze and History tabs, account menu, phone menu | `components/AppShell.tsx` |
| **Auth proxy** | Checks the session before any page or API route runs; redirects logged-out users to `/login`; returns 401 for API calls | `proxy.ts`, `lib/auth/routes.ts` |
| **Auth UI** | Sign up, log in, password reset, OAuth callback | `components/auth/*`, `app/auth/callback` |
| **File parsing** | Turns an uploaded PDF or DOCX into plain text | `app/api/resume`, `lib/parse/*` |
| **AI layer** | Provider switch, structured output, Gemini model fallback, result cache, rate limits | `lib/ai/client.ts`, `gemini.ts`, `cache.ts`, `limits.ts` |
| **AI tasks** | Extraction, suggestions, rewrites, cover letter, interview prep | `lib/ai/*.ts`, `lib/ai/prompts.ts` |
| **Honesty guards** | Reject generated text that adds numbers, missing skills or unknown technologies | `lib/ai/guards.ts` |
| **Deterministic core** | Skill normalisation, match score, ATS checks, compare ranking, learning plan | `lib/matching/*`, `lib/ats.ts`, `lib/compare.ts`, `lib/learning.ts` |
| **Browser storage** | History, tracker, learning progress, resume drafts, backup and restore | `lib/history.ts`, `lib/tracker.ts`, `lib/learning.ts`, `lib/resumeBuilder.ts`, `lib/backup.ts` |
| **PWA** | Manifest, service worker, install button, offline notice | `app/manifest.ts`, `public/sw.js`, `components/pwa/*` |

## 3. Main flow: Analyze

```
User            Browser                 Server                        AI provider
 │ upload file    │                        │                               │
 ├───────────────►│ POST /api/resume ─────►│ parse PDF/DOCX → text         │
 │                │◄──────── resumeText ───┤                               │
 │ paste job      │                        │                               │
 ├───────────────►│ POST /api/extract ────►│ limits → cache? ─────────────►│ AI call 1: extract
 │                │                        │◄───── resume + job JSON ──────┤ resume and job
 │                │◄──── structured data ──┤ Zod validate + clean          │
 │                │ POST /api/analyze ────►│ score + ATS (no AI)           │
 │                │                        │ suggestions ─────────────────►│ AI call 2
 │                │                        │ guards drop unsafe ones       │
 │                │◄──────── MatchResult ──┤                               │
 │  sees result   │ save to history        │                               │
 │◄───────────────┤ (localStorage)         │                               │
```

One analysis uses **two** AI requests. The score and ATS result never depend on the AI's judgement.

## 4. Key design decisions

| Decision | Reason | Trade-off |
| --- | --- | --- |
| **AI only for language tasks; scoring is code** | Scores must be repeatable and explainable. | Skill matching depends on good extraction and an alias list. |
| **Honesty enforced by guard functions** | Small models ignored "don't invent" instructions in testing. | Some valid rewrites are rejected and shown as "Kept as is". |
| **User data in `localStorage`, not a database** | Privacy, no storage cost, and it works offline. | No sync between devices; a JSON backup is the safeguard. |
| **Supabase only for accounts** | Restricts the AI routes to signed-in users without storing resumes. | One more external service and its configuration. |
| **Two AI providers behind one interface** | Ollama is free locally; Gemini works on a hosted site. | Each provider has to be tested separately. |
| **Gemini model fallback + one-hour cache** | Survives free-tier limits and retired models. | The cache is per serverless instance. |
| **In-memory rate limit (10 per minute per IP)** | Simple protection with no extra infrastructure. | Resets per instance; a basic safeguard, not exact. |
| **Next.js App Router with Cache Components** | Server routes and pages in one deployable app. | Render code must avoid request-time values such as `new Date()`. |

## 5. Data

| Data | Where it lives | Format |
| --- | --- | --- |
| User account and session | Supabase Auth, session cookies | Managed by Supabase |
| Analyses and comparisons | `localStorage` `resufit:history` | Zod-validated JSON array |
| Applications | `localStorage` `resufit:applications` | Zod-validated JSON array |
| Learning progress | `localStorage` `resufit:learning` | Skill → status map |
| Resume builder input and draft | `localStorage` `resufit:resume-builder`, `resufit:resume-draft` | JSON |
| AI results cache | Server memory (max 50 entries, 1-hour lifetime) | SHA-256 key → result |

Nothing the user uploads is stored on the server.

## 6. Security

- Every page and API route except the public ones requires a valid Supabase session, checked in `proxy.ts`.
- Only the Supabase **publishable** key reaches the browser; `GEMINI_API_KEY` is a server-only variable.
- Post-login redirects only follow same-site paths.
- Request bodies are validated with Zod; uploads are limited to 5 MB and to PDF or DOCX; text has length limits.
- Documents are passed to the AI as labelled data, and every AI response is validated against a schema.

## 7. Deployment

- **Hosting:** Vercel. Pushing to `main` deploys production; other branches get preview deployments.
- **CI (GitHub Actions, Node.js 24):** lint, unit tests (Vitest), production build and end-to-end tests (Playwright with axe-core) on every pull request.
- **Configuration:** `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `NEXT_PUBLIC_AI_PROVIDER_LABEL`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## 8. Technology stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Zod, Supabase Auth, Google Gemini / Ollama, `pdf-parse`, `mammoth`, Vitest, Playwright, axe-core, Vercel, GitHub Actions.
