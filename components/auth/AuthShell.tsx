import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { getSupabaseConfig } from "@/lib/supabase/config";

interface AuthShellProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Split layout for the login, signup and password pages: the form, and a marked-up resume sheet. */
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  const configured = Boolean(getSupabaseConfig());
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <main className="flex flex-col px-4 py-8 sm:px-10">
        <Link
          href="/"
          aria-label="ResuFit home"
          className="inline-flex self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo size={30} />
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-5xl font-semibold leading-tight tracking-tight text-stone-900">
            {title}
            <span aria-hidden="true" className="text-indigo-600">.</span>
          </h1>
          <p className="mt-2 text-stone-600">{description}</p>
          {!configured && (
            <div role="note" className="mt-6 rounded-md border border-indigo-200 bg-indigo-50 p-4 text-sm text-stone-800">
              Accounts aren&apos;t set up on this copy of ResuFit yet (the Supabase keys are
              missing), so you can use the app without logging in.{" "}
              <Link href="/home" className="font-semibold underline underline-offset-2">
                Open ResuFit
              </Link>
            </div>
          )}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-stone-600">{footer}</div>}
        </div>
      </main>

      <aside
        aria-hidden="true"
        className="relative hidden items-center justify-center overflow-hidden border-l border-stone-200 bg-indigo-50 p-12 dark:bg-stone-100 lg:flex"
      >
        <div className="ruled w-full max-w-md -rotate-2 rounded-sm border border-stone-300 bg-card px-10 pb-10 pt-8 sheet">
          <div className="border-b-[3px] border-double border-stone-300 pb-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600">Reviewer&apos;s notes</p>
          </div>
          <p className="mt-6 font-display text-4xl font-semibold leading-tight text-stone-900">
            Fit every application, <em className="text-indigo-600">honestly.</em>
          </p>
          <ul className="mt-6 grid gap-1 text-stone-800">
            {[
              "Match score and ATS check for any job",
              "Rewrites that never invent experience",
              "Tailored resume, cover letter and interview prep",
            ].map((item) => (
              <li key={item} className="flex items-baseline gap-3 leading-8">
                <span className="font-display text-lg italic text-indigo-600">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4 font-mono text-xs">
            <span className="rounded-[50%] px-3 py-1 text-stone-900 ring-2 ring-indigo-600/80">React — matched</span>
            <span className="marker text-stone-900">Docker — to learn</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
