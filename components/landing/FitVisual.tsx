/** Hero visual: a resume sheet marked up in red pen against a job post. Decorative. */
export function FitVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[27rem] w-full max-w-lg select-none">
      {/* Job post, tucked underneath */}
      <div className="absolute right-0 top-2 w-52 rotate-[5deg] rounded-sm border border-stone-300 bg-stone-100 p-4 sheet">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">Job post · No. 0412</p>
        <p className="mt-1 font-display text-base font-semibold text-stone-900">Frontend Developer</p>
        <ul className="mt-3 grid gap-1.5 font-mono text-[11px] text-stone-700">
          <li>— React <span className="text-green-700">✓</span></li>
          <li>— Node.js <span className="text-green-700">✓</span></li>
          <li>— Docker <span className="font-bold text-indigo-600">?</span></li>
          <li>— SQL <span className="text-green-700">✓</span></li>
        </ul>
      </div>

      {/* The resume */}
      <div className="ruled absolute left-0 top-10 w-[19rem] -rotate-2 rounded-sm border border-stone-300 bg-card px-6 pb-6 pt-5 sheet">
        <div className="border-b-[3px] border-double border-stone-300 pb-2">
          <p className="font-display text-xl font-semibold text-stone-900">Alex Rivera</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">Software developer</p>
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">Experience</p>
        <p className="mt-1 text-[12.5px] leading-[2rem] text-stone-500 line-through decoration-indigo-600 decoration-2">
          Worked on backend for events app.
        </p>
        <p className="-mt-2 font-display text-[13px] italic leading-6 text-indigo-700">
          Built Node.js REST endpoints for campus events.
        </p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">Skills</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium text-stone-900">
          <span className="rounded-[50%] px-2 ring-2 ring-indigo-600/80">React</span>
          <span className="rounded-[50%] px-2 ring-2 ring-indigo-600/80">Node.js</span>
          <span className="marker">SQL</span>
          <span className="text-stone-500">Figma</span>
        </div>
      </div>

      {/* Red-pen score in the margin */}
      <div className="absolute bottom-6 right-6 flex rotate-[-8deg] flex-col items-center">
        <div className="flex size-28 items-center justify-center rounded-full border-[3px] border-indigo-600 bg-background/70">
          <span className="font-display text-5xl font-semibold italic text-indigo-600">82</span>
        </div>
        <span className="mt-1 font-display text-sm italic text-indigo-700">good fit — learn Docker</span>
      </div>

      <span className="absolute bottom-2 left-8 rotate-2 rounded-sm bg-[var(--highlight)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-900">
        ✓ Nothing invented
      </span>
    </div>
  );
}
