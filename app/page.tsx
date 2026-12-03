import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CircleCheck,
  Columns3,
  FileText,
  GraduationCap,
  Mail,
  PenLine,
  ShieldCheck,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { FitVisual } from "@/components/landing/FitVisual";
import { LandingAuthLinks } from "@/components/landing/LandingAuthLinks";

export const metadata: Metadata = {
  title: { absolute: "ResuFit – AI resume analyzer" },
};

const STATS = [
  ["6", "ATS checks on every resume"],
  ["3", "jobs compared side by side"],
  ["0", "invented skills or numbers"],
  ["100%", "of your history kept in your browser"],
];

const STEPS = [
  ["Upload", "Add your resume as a PDF or DOCX file."],
  ["Paste", "Drop in the job description you're aiming for."],
  ["Review", "See your match, gaps, and ATS check in seconds."],
  ["Apply", "Download a tailored resume and cover letter."],
];

const FEATURES: { icon: LucideIcon; title: string; detail: string; wide?: boolean }[] = [
  {
    icon: Target,
    title: "A score you can explain",
    detail:
      "Match scores and ATS checks are rule-based, so the same resume and job always give the same result, and you can see why.",
    wide: true,
  },
  { icon: PenLine, title: "Rewrites you approve", detail: "Accept or reject every suggested bullet." },
  { icon: FileText, title: "Tailored resume", detail: "One clean column, ready to save as PDF." },
  { icon: Mail, title: "Cover letter & interview prep", detail: "Built only from what's on your resume." },
  { icon: Columns3, title: "Compare jobs", detail: "Rank up to three roles for one resume." },
  {
    icon: GraduationCap,
    title: "Close the gaps",
    detail:
      "A learning plan with official docs for each missing skill, plus a tracker for applications and follow-ups.",
    wide: true,
  },
];

const FAQS = [
  [
    "Does ResuFit make things up?",
    "No. Every generated sentence is checked against your resume. Rewrites that add numbers, skills, or tools you don't have are rejected or kept as your original wording.",
  ],
  [
    "Where is my data stored?",
    "Your resume is sent to the AI provider to create the analysis and isn't stored by ResuFit. Your history, tracker, and learning progress stay in your browser, and you can back them up or delete them at any time.",
  ],
  ["Which files can I upload?", "PDF and DOCX files up to 5 MB with selectable text. Scanned images aren't supported."],
  ["Is it free?", "Yes. Create an account and start analyzing."],
];

const SECTION_LINKS = [
  ["#how-it-works", "How it works"],
  ["#features", "Features"],
  ["#faq", "FAQ"],
];

function Kicker({ number, children }: { number: string; children: string }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.16em] text-indigo-700">
      § {number} — {children}
    </p>
  );
}

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="relative">
        <header className="mx-auto max-w-6xl px-4 pt-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <Link
              href="/"
              aria-label="ResuFit home"
              className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo size={32} />
            </Link>
            <nav
              aria-label="Sections"
              className="hidden items-center gap-7 font-mono text-xs uppercase tracking-[0.12em] text-stone-700 md:flex"
            >
              {SECTION_LINKS.map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="rounded hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {label}
                </a>
              ))}
            </nav>
            <nav aria-label="Account" className="flex items-center gap-2">
              <LandingAuthLinks />
            </nav>
          </div>
          <div className="flex justify-between border-y-[3px] border-double border-stone-300 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-stone-600">
            <span>The honest resume review</span>
            <span className="hidden sm:inline">Free · PDF or DOCX · Works on your phone</span>
          </div>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-indigo-700">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Honest AI resume analyzer
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.02] tracking-tight text-stone-900 sm:text-7xl">
              See how well you <em className="text-indigo-600">fit</em>{" "}
              <span className="marker">before you apply.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-stone-700">
              ResuFit compares your resume with any job description, shows the skills you match and
              the ones you&apos;re missing, and helps you say what&apos;s true more clearly.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <LandingAuthLinks size="large" />
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-700">
              {["Free to use", "PDF or DOCX", "Works on your phone"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CircleCheck aria-hidden="true" className="size-4 text-indigo-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <FitVisual />
        </div>
      </section>

      <main className="flex-1">
        <section aria-label="ResuFit in numbers" className="border-y border-stone-200 bg-indigo-50">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:px-8 lg:grid-cols-4">
            {STATS.map(([value, label], index) => (
              <div
                key={label}
                className={`flex flex-col-reverse py-9 pr-6 ${index ? "lg:border-l lg:border-stone-200 lg:pl-8" : ""}`}
              >
                <dt className="mt-1 text-sm text-stone-600">{label}</dt>
                <dd className="font-display text-5xl font-semibold italic text-indigo-700">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-6 px-4 py-24 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <Kicker number="01">How it works</Kicker>
            <h2
              id="how-heading"
              className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl"
            >
              From job post to application in four steps
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
              {STEPS.map(([title, detail], index) => (
                <li key={title} className="border-t-2 border-indigo-200 pt-5">
                  <span className="font-display text-6xl font-semibold italic leading-none text-indigo-600">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-2xl font-semibold text-stone-900">{title}</h3>
                  <p className="mt-2 text-stone-600">{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="rewrite-heading" className="border-y border-stone-300 bg-stone-100 px-4 py-24 sm:px-8">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
            <div>
              <Kicker number="02">Rewrites</Kicker>
              <h2 id="rewrite-heading" className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Stronger bullets. <em className="text-indigo-600">Same facts.</em>
              </h2>
              <p className="mt-5 text-lg leading-8 text-stone-700">
                AI tools love to turn &ldquo;15 APIs&rdquo; into &ldquo;20+&rdquo;. ResuFit checks every
                rewrite against your resume, so numbers, skills, and tools stay exactly as true as
                you wrote them.
              </p>
              <ul className="mt-6 grid gap-3">
                {[
                  "Numbers that aren't in your resume are rejected",
                  "Missing skills are never claimed",
                  "Only tools already in the project are mentioned",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-stone-800">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-green-700" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ruled rotate-1 rounded-sm border border-stone-300 bg-card p-8 sheet">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-stone-600">Before</p>
              <p className="mt-1 text-lg leading-8 text-stone-600 line-through decoration-indigo-600 decoration-2">
                Worked on the backend for a student events app.
              </p>
              <p className="mt-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-indigo-700">
                <ArrowRight aria-hidden="true" className="size-4" />
                After
              </p>
              <p className="mt-1 font-display text-xl italic leading-8 text-stone-900">
                Built Node.js and Express REST endpoints to manage campus events and sign-ups.
              </p>
              <p className="mt-6 inline-flex items-center gap-1.5 rounded-sm bg-green-50 px-2.5 py-1 font-mono text-xs font-medium text-green-800 ring-1 ring-green-300">
                <CircleCheck aria-hidden="true" className="size-3.5" />
                Tools and facts match your resume
              </p>
            </div>
          </div>
        </section>

        <section id="features" aria-labelledby="features-heading" className="scroll-mt-6 px-4 py-24 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <Kicker number="03">Features</Kicker>
            <h2 id="features-heading" className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
              One place for the whole application
            </h2>
            <ul className="mt-12 grid border-l border-t border-stone-200 md:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, detail, wide }) => (
                <li
                  key={title}
                  className={`border-b border-r border-stone-200 p-8 ${wide ? "bg-indigo-50 md:col-span-2" : "bg-card"}`}
                >
                  <Icon aria-hidden="true" className="size-7 text-indigo-600" strokeWidth={1.5} />
                  <h3 className="mt-5 text-2xl font-semibold text-stone-900">{title}</h3>
                  <p className="mt-2 leading-7 text-stone-700">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="scroll-mt-6 border-t border-stone-300 bg-stone-100 px-4 py-24 sm:px-8"
        >
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <Kicker number="04">FAQ</Kicker>
              <h2 id="faq-heading" className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Questions
              </h2>
            </div>
            <div className="divide-y divide-stone-200 border-y border-stone-300">
              {FAQS.map(([question, answer]) => (
                <details key={question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded font-display text-xl font-semibold text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {question}
                    <span
                      aria-hidden="true"
                      className="font-mono text-2xl text-indigo-600 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-7 text-stone-700">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-heading" className="px-4 py-24 sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 border-y-[3px] border-double border-stone-300 py-14 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="cta-heading" className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Ready for your <em className="text-indigo-600">next</em> application?
              </h2>
              <p className="mt-3 text-stone-700">Create a free account and analyze your first resume in minutes.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LandingAuthLinks size="large" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
