import type { ReactNode } from "react";

/** Shared page width and spacing inside the app shell. */
export const PAGE_CLASS =
  "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 lg:py-10";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Editorial page heading: a serif title over a double rule, like the top of a resume. */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <header
      className={`flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-double border-stone-300 pb-5 ${className ?? ""}`}
    >
      <div className="min-w-0 space-y-2">
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-stone-900 sm:text-5xl">
          {title}
          <span aria-hidden="true" className="text-indigo-600">.</span>
        </h1>
        {description && <p className="max-w-2xl text-stone-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
