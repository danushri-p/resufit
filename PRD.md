# ResuFit: Product Requirements Document (PRD)

**Live site:** https://resufit-one.vercel.app · **Code:** https://github.com/danushri-p/resufit

## 1. Problem

Job seekers send the same resume to many jobs. Tailoring it by hand is slow, and AI tools that do it for them often invent experience, numbers and skills. An invented claim can get a candidate rejected, or caught out in an interview.

People also don't know *why* a resume fails: which required skills are missing, whether an applicant tracking system (ATS) can read it, and what to learn next.

## 2. Goal

Help a candidate tailor each application **using only what is true about them**, explain the match in a way they can check, and show them how to close real gaps honestly.

### Success measures

| Measure | Target |
| --- | --- |
| Time from opening Analyze to seeing a score | under 30 seconds on Gemini |
| Same resume and job give the same score | 100% (deterministic scoring) |
| Generated text that adds a number, skill or technology the resume doesn't contain | 0 (guarded in code and covered by regression tests) |
| Accessibility violations found by axe-core | 0 on every page |
| Pages usable at 375px phone width | all |

## 3. Users

- **Students and freshers** applying for internships and first jobs. They have projects rather than work experience and need to know which skills to learn.
- **Early-career developers** applying to several roles at once. They need to see quickly which job fits best and to tailor the resume for each one.
- **Career switchers.** They need an honest view of the gap between their background and a target role.

## 4. User stories

1. As a job seeker, I upload my resume (PDF or DOCX) and paste a job description, so that I get a match score with the reasons behind it.
2. As a job seeker, I see which must-have and nice-to-have skills I'm missing, so that I know what is holding me back.
3. As a job seeker, I get an ATS check (contact details, section headings, length, keywords, action verbs, metrics), so that my resume isn't filtered out by software.
4. As a job seeker, I get improved bullet points that never invent facts, so that I can use them without lying.
5. As a job seeker, I build a tailored one-column resume and save it as a PDF or text.
6. As a job seeker, I generate a cover letter and interview questions based on my own resume.
7. As a job seeker, I compare one resume against up to three jobs, so that I can apply where I fit best.
8. As a learner, I turn missing skills into a learning plan with official documentation and a practice project.
9. As an applicant, I track my applications, statuses and follow-up dates, and export follow-ups to my calendar.
10. As a user, I sign up and log in, so that only I can use the app with my account.
11. As a privacy-minded user, I back up, restore or delete all my data.

## 5. Scope

### In scope: functional requirements

| ID | Requirement |
| --- | --- |
| F1 | **Accounts:** email and password sign-up and login, password reset, and optional Google sign-in (Supabase Auth). Every app page and AI route requires login; the landing and auth pages are public. |
| F2 | **Upload:** accept PDF and DOCX files up to 5 MB, or pasted text. Resume text is limited to 20,000 characters and job text to 10,000 characters. |
| F3 | **Extraction:** AI reads the resume and the job description into structured data (skills, experience, projects, education, required skills, years of experience) in one combined request. |
| F4 | **Match score:** 70% must-have skill coverage + 20% nice-to-have coverage + 10% experience coverage, labelled Strong (≥80), Good (≥60), Partial (≥40) or Weak. |
| F5 | **ATS check:** six rule-based checks, each pass, warn or fail with an explanation. |
| F6 | **Suggestions and rewrites:** AI suggestions and bullet rewrites that pass honesty guards; a bullet that fails is shown as "Kept as is". |
| F7 | **Tailored resume, cover letter and interview prep** generated from the resume and job. |
| F8 | **Compare:** one resume against 1–3 jobs, ranked, with the skill gaps that unlock the most jobs. |
| F9 | **Learning plan** per missing skill with status: not started, learning or done. |
| F10 | **Application tracker** with statuses, follow-up dates, response rate, CSV export and calendar (.ics) export. |
| F11 | **History** of analyses and comparisons that can be reopened. |
| F12 | **Your data:** back up to a JSON file, restore from it, or delete everything. |
| F13 | **Installable app (PWA)** with an offline page; features stored in the browser work offline. |

### Non-functional requirements

| ID | Requirement |
| --- | --- |
| N1 | **Honesty:** generated text must not add numbers, percentages, missing skills or technologies that aren't in the resume. This is enforced in code, not only by prompts. |
| N2 | **Explainability:** scores and ATS results are computed by deterministic code, never by the AI. |
| N3 | **Privacy:** resume data and history stay in the user's browser (`localStorage`). Only resume and job text is sent to the AI provider. Secrets stay on the server. |
| N4 | **Reliability:** if a Gemini model is rate-limited, overloaded or retired, the app falls back to other models. Identical requests are cached for one hour. |
| N5 | **Abuse limits:** 10 AI requests per minute per IP address. |
| N6 | **Accessibility:** WCAG AA contrast, keyboard navigation and labelled controls, checked with axe-core in CI. |
| N7 | **Responsive:** usable on phones from 375px wide. |
| N8 | **Quality:** lint, unit tests, a production build and end-to-end tests run on every pull request. |

### Out of scope

- Applying to jobs or scraping job boards.
- Storing resumes on a server or syncing data between devices (accounts control access; data stays local).
- Writing a resume from nothing for someone with no resume.
- Paid plans.

## 6. User flow

```
Landing page ──► Sign up / Log in ──► Home
                                       │
                ┌──────────────────────┼─────────────────────┐
                ▼                      ▼                     ▼
             Analyze                History                Your data
   upload resume + paste job      reopen past results      backup / restore / delete
                │
                ▼
   Score + missing skills + ATS check
                │
     ┌──────────┼───────────┬──────────────┬────────────┐
     ▼          ▼           ▼              ▼            ▼
 Improve    Tailored     Cover letter   Learning plan  Track application
 bullets    resume (PDF) / interview                   (tracker + calendar)
```

## 7. Assumptions and constraints

- The deployed site uses Google Gemini's free tier, so heavy use may hit rate limits. Ollama is for local development only.
- Hosted on Vercel's serverless platform: in-memory caches and rate limits reset per instance.
- Users have a modern browser with `localStorage` enabled.

## 8. Risks

| Risk | Mitigation |
| --- | --- |
| AI invents facts | Guard functions check every generated sentence and drop any that fail; each past failure has a regression test. |
| Free-tier quota runs out | One Analyze uses two AI calls instead of three, results are cached, and models fall back automatically. |
| Prompt injection inside a resume or job post | Documents are passed as clearly labelled data and the output is validated against a Zod schema. |
| Data loss when browser storage is cleared | JSON backup and restore. |
| A login redirect sends users to another site | Only same-site paths are followed after login (`safeNextPath`). |

## 9. Release plan

1. Core analyze flow and match scoring.
2. ATS check, suggestions and guarded rewrites.
3. Tailored resume, cover letter and interview prep.
4. Compare, learning plan and application tracker.
5. PWA, data backup and accessibility hardening.
6. Supabase accounts, landing page and the editorial redesign (current release).
