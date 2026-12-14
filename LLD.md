# ResuFit: Low-Level Design (LLD)

Module-level design of ResuFit: data models, API contracts, algorithms and error handling. The overall architecture is in [HLD.md](HLD.md).

## 1. Folder structure

```
app/                 Pages and API routes (Next.js App Router)
  api/resume         File upload → text
  api/extract        AI extraction of resume and job
  api/analyze        Score, ATS checks, suggestions
  api/rewrite        Guarded bullet rewrites
  api/cover-letter   Cover letter
  api/interview-prep Interview questions
  api/compare        One resume against 1–3 jobs
  auth/callback      Supabase OAuth and email-link callback
components/          UI: AppShell, auth, results, landing, pwa, ui
lib/
  ai/                AI client, Gemini, prompts, cache, limits, guards, tasks
  matching/          Skill normalisation, score, match result
  parse/             PDF and DOCX parsers
  auth/              Route rules, useUser hook
  supabase/          Supabase config and browser client
  ats.ts, compare.ts, learning.ts, tracker.ts, history.ts, backup.ts, calendar.ts, resumeBuilder.ts
proxy.ts             Session check before every request
tests/               Vitest unit tests
e2e/                 Playwright end-to-end tests
```

## 2. Data models (`lib/schemas.ts`, Zod)

```ts
Resume {
  name, email, summary: string | null
  skills: string[]
  experience: { role, company, startDate, endDate: string | null; bullets: string[] }[]
  projects:   { name, description: string | null; techStack: string[]; bullets: string[] }[]
  education:  { degree, institution, year: string | null }[]
  certifications: string[]
}

JobRequirements {
  jobTitle, company: string | null
  mustHaveSkills: string[]
  niceToHaveSkills: string[]
  yearsOfExperience: number | null
  responsibilities: string[]
  keywords: string[]
}

Extraction  { resume: Resume; job: JobRequirements }
Suggestions { suggestions: { title: string; detail: string }[] }
AtsCheck    { id: string; label: string; status: "pass" | "warn" | "fail"; detail: string }
MatchResult { score, label, matched and missing skills, ats { score, checks }, suggestions, ... }
```

Every AI response is parsed with these schemas. Every value read from `localStorage` is validated again, and invalid entries are skipped.

### Browser storage keys

| Key | Contents | Module |
| --- | --- | --- |
| `resufit:history` | Analysis and comparison entries (discriminated union) | `lib/history.ts` |
| `resufit:applications` | Tracked applications | `lib/tracker.ts` |
| `resufit:learning` | `Record<skillKey, "not-started" \| "learning" \| "done">` | `lib/learning.ts` |
| `resufit:resume-builder` | Input for the resume builder | `lib/resumeBuilder.ts` |
| `resufit:resume-draft` | The user's edited draft | `lib/resumeBuilder.ts` |

## 3. API contracts

All routes accept `POST`. Responses are JSON; errors are `{ error: string, retryAfterSeconds?: number }`. Without a session, `proxy.ts` returns **401** before the route runs.

| Route | Request | Success response | Errors |
| --- | --- | --- | --- |
| `/api/resume` | `multipart/form-data` with `file` (PDF or DOCX, ≤ 5 MB) | `{ text }` | 400 no file; 413 over 5 MB; 415 not PDF or DOCX; 422 no readable text |
| `/api/extract` | `{ resumeText, jobText }` (job ≥ 50 characters) | `{ resume, job }` | 400 invalid or too long; 429 rate limit; 502/503 AI failure |
| `/api/analyze` | `{ resume, job, resumeText, jobText }` | `MatchResult` | 400, 429, AI errors (the score is still returned without suggestions) |
| `/api/rewrite` | Resume, job and project bullets | `{ rewrites: { original, rewritten }[] }` | 400, 429, AI errors |
| `/api/cover-letter` | Resume, job and texts | `CoverLetter` | 400, 429, AI errors |
| `/api/interview-prep` | Resume, job and texts | `InterviewPrepResult` | 400, 429, AI errors |
| `/api/compare` | `{ resumeText, jobTexts: string[1..3] }` | `CompareResult` | 400; 429 (costs `jobs + 1` requests) |

**Order of checks in each AI route:** parse the JSON → validate with Zod → check text length limits (resume ≤ 20,000 and job ≤ 10,000 characters) → `consumeAIRequest(ip)` → run the task → map any error with `getAIError` to a user-friendly message and status.

## 4. Algorithms

### 4.1 Skill normalisation (`lib/matching/skills.ts`)

`normalizeSkill(s)`: lowercase, trim, collapse spaces, map through `SKILL_ALIASES` (for example `reactjs` → `react`, `node.js` → `node`), and drop a trailing `js`/`.js` suffix. Must-have and nice-to-have skills are matched against the resume's skills, project tech stacks and text using normalised forms.

### 4.2 Match score (`lib/matching/score.ts`)

```
coverage(matched, required) = required.length == 0 ? 1 : matched / required

experience = yearsOfExperience == null or <= 0 ? 1
           : min(experienceEntries / yearsOfExperience, 1)

score = round(100 × (0.7 × coverage(mustHave)
                   + 0.2 × coverage(niceToHave)
                   + 0.1 × experience))

label: ≥ 80 Strong match · ≥ 60 Good match · ≥ 40 Partial match · else Weak match
```

### 4.3 ATS checks (`lib/ats.ts`)

| Check | Pass | Warn | Fail |
| --- | --- | --- | --- |
| Contact | email and phone (10–15 digits, not a year range) | one of them | neither |
| Sections | Skills, Education and Experience/Projects headings | 1 missing | 2+ missing |
| Length | 300–900 words | 200–299 or 901–1,200 | otherwise |
| Keywords | ≥ 70% of job skills appear in the text | ≥ 40% | < 40% |
| Action verbs | ≥ 70% of bullets start with a strong verb | ≥ 40% | < 40% |
| Metrics | at least one bullet contains a number | — | none |

Keyword search uses sliding windows of 1–5 words, each normalised, so "Node.js" matches "node".

### 4.4 Honesty guards (`lib/ai/guards.ts`)

A **suggestion** is dropped (`shouldDropSuggestion`) when:
- `containsUnsupportedNumbers`: it contains any percentage, or a number that doesn't appear in the resume;
- `mentionsMissingSkill` without `containsLearningPhrase`: it claims a skill the candidate lacks, rather than suggesting they learn it;
- `repeatsQuotedText`: it quotes the same text twice.

A **rewrite** is used (`canUseRewrite`) only when it:
- differs from the original;
- keeps every number from the original and adds none;
- adds no missing skill that the original didn't already mention;
- names no technology outside the project's tech stack or the known resume technologies.

A rewrite that fails any check is discarded: the original bullet is kept and shown as **"Kept as is"**.

### 4.5 Compare (`lib/compare.ts`)

The resume is extracted once, and each job is extracted and scored. Jobs are ranked by score. Missing skills are counted across jobs, and the skills missing from the most jobs are listed first, because learning them improves the most applications. If every job fails, the first error is returned.

### 4.6 Learning plan (`lib/learning.ts`)

`buildLearningPlan(entry)` makes one item per missing skill, with an official documentation link from `lib/learningResources.ts` and a practice project idea based on the user's own project. The status is stored per skill key.

### 4.7 Tracker (`lib/tracker.ts`, `lib/calendar.ts`)

Applications have a status (saved, applied, interviewing, offer or rejected), a date and an optional follow-up date. `isFollowUpDue` compares the follow-up with today's date. `getTrackerStats` computes totals and the response rate. `exportApplicationsCsv` and the calendar module produce CSV and `.ics` files.

## 5. AI layer

### 5.1 Provider selection (`lib/ai/client.ts`)

`getAIProvider()` reads `AI_PROVIDER` (`ollama` or `gemini`). `generateStructured({ prompt, schema, sourceText, userMessage })` sends the request, parses the JSON, validates it with the Zod schema and cleans skill arrays (`cleanSkillArray`).

### 5.2 Gemini with fallback (`lib/ai/gemini.ts`)

- Primary model: `GEMINI_MODEL`, default `gemini-2.5-flash`.
- Fallbacks: `GEMINI_FALLBACK_MODELS`, default `gemini-flash-lite-latest` then `gemini-3.5-flash-lite`.
- Moves to the next model on **429** (rate limit), **5xx** (overloaded) and **404** (model retired).
- Reads `retryDelay` from Gemini's 429 response and returns `retryAfterSeconds` to the user.

### 5.3 Cache (`lib/ai/cache.ts`)

- Key: `sha256(JSON.stringify([provider, model, promptVersion, inputText]))`.
- Stores the **promise**, so identical requests arriving at the same time share one AI call.
- At most 50 entries with a one-hour lifetime; least recently used entries are removed first, and failed results are not kept.

### 5.4 Rate limit (`lib/ai/limits.ts`)

A per-IP counter in a `Map` (the IP comes from the first `x-forwarded-for` value), 10 requests per 60-second window. `consumeAIRequest(ip, now, amount)` lets Compare reserve several requests at once. Expired entries are removed on every call.

## 6. Authentication

`proxy.ts` runs on every request except static files and icons:

1. If Supabase isn't configured (local development or CI), let the request through.
2. Create a Supabase server client using the request cookies; `auth.getClaims()` checks the session and refreshes it when needed.
3. `decideAuth(pathname, search, signedIn)`:
   - `/api/*` without a session → **401** JSON.
   - Signed in on `/login`, `/signup` or `/forgot-password` → redirect to `/home`.
   - Signed out on a non-public page → redirect to `/login?next=<path>`.
4. Refreshed session cookies are copied onto any redirect response.

`safeNextPath(next)` accepts only paths that start with `/` (not `//` or `/\`) and aren't auth pages, which prevents open redirects. Public paths are `/`, `/login`, `/signup`, `/forgot-password`, `/offline` and `/auth/*`.

## 7. Error handling

| Situation | Behaviour |
| --- | --- |
| Invalid JSON or schema | 400 with a plain-language message |
| Text too long | 400 naming the limit |
| Over the rate limit | 429 "wait a minute" |
| Gemini quota reached | Fall back to another model; if all fail, 429 with `retryAfterSeconds` |
| AI returns invalid JSON | Rejected by the Zod schema and mapped to a friendly error |
| Suggestions fail during Analyze | The score and ATS result are still returned |
| Corrupt `localStorage` entry | Skipped on read; the rest of the data is kept |
| Page crash | `app/error.tsx` shows a retry screen; `app/not-found.tsx` handles 404s |
| Offline | The service worker serves `/offline`; browser-stored features keep working |

## 8. Backup and restore (`lib/backup.ts`)

- `createBackup()` returns `{ app: "resufit", version: 1, exportedAt, history, applications, learning }`.
- `parseBackup(text)` rejects files over 5 MB, the wrong version or an invalid shape.
- `restoreBackup()` merges the data and returns how many items were added or skipped.
- `deleteAllData()` clears every `resufit:*` key.

## 9. Testing

| Layer | Tool | Examples |
| --- | --- | --- |
| Unit | Vitest | `score.test.ts`, `ats.test.ts`, `guards.test.ts`, `skills.test.ts`, `limits.test.ts`, `gemini.test.ts`, `authRoutes.test.ts`, `backup.test.ts`, `tracker.test.ts` |
| API routes | Vitest with a mocked AI | `analyzeRoute.test.ts`, `extractRoute.test.ts`, `compareRoute.test.ts` |
| End to end | Playwright with fixtures | `analyze.spec.ts`, `upload.spec.ts`, `compare.spec.ts`, `tracker.spec.ts`, `auth.spec.ts`, `pwa.spec.ts` |
| Accessibility | axe-core in Playwright | `a11y.spec.ts`, `mobile.spec.ts` (375px) |

Every past case of the AI inventing a fact has a regression test in `guards.test.ts` or `rewrite.test.ts`.
