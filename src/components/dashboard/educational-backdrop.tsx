import {
  Atom,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe2,
  GraduationCap,
  Lightbulb,
  Microscope,
  Orbit,
  PencilRuler,
  Sigma,
} from "lucide-react";

/**
 * Page-level educational wallpaper. It sits behind the dashboard content and
 * only peeks out through the gutters and gaps between panels, so the study
 * motifs never compete with the real interface.
 */
export function EducationalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-4 inset-y-0 -z-10 overflow-hidden sm:-inset-x-6 lg:-inset-x-8"
    >
      <div className="edu-blueprint absolute inset-0 opacity-60" />
      <div className="bg-primary/[0.05] absolute -top-24 -right-24 size-[24rem] rounded-full blur-3xl" />
      <div className="absolute top-[38%] -left-32 size-[22rem] rounded-full bg-sky-400/[0.06] blur-3xl" />
      <div className="absolute right-[-8rem] bottom-[8%] size-[20rem] rounded-full bg-emerald-400/[0.05] blur-3xl" />

      {/* Left study rail: book, calculator, formula, and margin note. */}
      <div className="absolute inset-y-[5%] left-8 hidden w-16 -translate-x-1/2 flex-col items-center justify-between xl:flex">
        <div className="edu-drift text-primary/[0.09]">
          <BookOpen className="size-16" strokeWidth={1} />
        </div>
        <span className="via-primary/15 h-20 w-px bg-gradient-to-b from-transparent to-transparent" />
        <div className="edu-drift text-sky-700/[0.09] [animation-delay:1.4s]">
          <Calculator className="size-12" strokeWidth={1} />
        </div>
        <p className="edu-formula text-primary/20 -rotate-90 text-[10px] tracking-[0.34em] whitespace-nowrap">
          STUDY · PLAN · APPLY
        </p>
        <span className="via-primary/15 h-16 w-px bg-gradient-to-b from-transparent to-transparent" />
        <div className="edu-drift text-emerald-700/[0.08] [animation-delay:2.6s]">
          <Microscope className="size-12" strokeWidth={1} />
        </div>
        <span className="via-primary/15 h-24 w-px bg-gradient-to-b from-transparent to-transparent" />
        <div className="edu-drift text-primary/[0.08] [animation-delay:0.8s]">
          <PencilRuler className="size-14" strokeWidth={1} />
        </div>
      </div>

      {/* Right study rail: orbit, formulas, flask, and a globe. */}
      <div className="absolute inset-y-[7%] right-8 hidden w-16 translate-x-1/2 flex-col items-center justify-between xl:flex">
        <div className="edu-orbit text-primary/[0.12]">
          <Orbit className="size-16" strokeWidth={1} />
        </div>
        <p className="edu-formula text-primary/20 rotate-90 text-[10px] tracking-[0.34em] whitespace-nowrap">
          LEARN · EXPLORE · APPLY
        </p>
        <div className="edu-drift text-emerald-700/[0.09] [animation-delay:1.1s]">
          <FlaskConical className="size-12" strokeWidth={1} />
        </div>
        <p className="edu-formula -rotate-90 text-[12px] whitespace-nowrap text-sky-700/20">
          a² + b² = c²
        </p>
        <div className="edu-drift text-primary/[0.09] [animation-delay:2.2s]">
          <Globe2 className="size-14" strokeWidth={1} />
        </div>
        <span className="via-primary/15 h-20 w-px bg-gradient-to-b from-transparent to-transparent" />
        <div className="edu-drift text-amber-600/[0.09] [animation-delay:0.5s]">
          <Lightbulb className="size-12" strokeWidth={1} />
        </div>
      </div>
    </div>
  );
}

/**
 * Educational backdrop used inside the dashboard hero. Unlike the page
 * wallpaper this is dense with chalk-style formulas, orbit paths, and floating
 * academic tools because the hero is the visual cover of the study journal.
 */
export function DashboardHeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="academic-grid absolute inset-0 opacity-55" />
      <div className="study-dots absolute inset-0 opacity-30" />
      <div className="bg-primary/10 absolute -top-28 -right-24 size-80 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-24 size-72 rounded-full bg-sky-400/10 blur-3xl" />

      {/* Notebook margin with punched holes. */}
      <span className="absolute inset-y-5 left-5 hidden w-px bg-rose-400/20 sm:block" />
      <span className="absolute inset-y-4 left-[17px] hidden flex-col justify-between sm:flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className="border-border bg-background size-1.5 rounded-full border"
          />
        ))}
      </span>

      {/* Chalk formulas scattered across the hero. */}
      <span className="edu-formula text-primary/[0.08] absolute top-5 right-[34%] hidden text-sm md:block">
        E = mc²
      </span>
      <span className="edu-formula text-primary/[0.06] absolute top-12 right-[13%] hidden rotate-6 text-2xl lg:block">
        ∑
      </span>
      <span className="edu-formula absolute right-[28%] bottom-24 hidden -rotate-3 text-xs text-sky-700/[0.09] md:block">
        a² + b² = c²
      </span>
      <span className="edu-formula text-primary/[0.08] absolute bottom-12 left-[42%] hidden text-base lg:block">
        π ≈ 3.14159
      </span>
      <span className="edu-formula absolute top-1/2 left-[3%] hidden -rotate-90 text-[10px] tracking-[0.3em] text-emerald-700/[0.08] md:block">
        ∫ f(x) dx
      </span>

      {/* Orbit rings in the open corner. */}
      <svg
        viewBox="0 0 320 320"
        fill="none"
        className="edu-orbit text-primary/[0.09] absolute -top-20 -right-12 size-[20rem] sm:-top-24 sm:-right-6 sm:size-[24rem]"
      >
        <ellipse
          cx="160"
          cy="160"
          rx="132"
          ry="48"
          stroke="currentColor"
          strokeWidth="1.4"
          transform="rotate(24 160 160)"
        />
        <ellipse
          cx="160"
          cy="160"
          rx="132"
          ry="48"
          stroke="currentColor"
          strokeWidth="1.4"
          transform="rotate(-42 160 160)"
        />
        <circle cx="160" cy="160" r="5" fill="currentColor" />
        <circle cx="46" cy="106" r="3.5" fill="currentColor" />
        <circle cx="268" cy="228" r="3" fill="currentColor" />
      </svg>

      {/* Floating academic tool chips. */}
      <div className="absolute top-8 right-8 hidden items-center gap-2 xl:flex">
        <span className="academic-float border-primary/10 bg-card/65 text-primary/45 grid size-11 place-items-center rounded-2xl border shadow-sm backdrop-blur">
          <GraduationCap className="size-4.5" />
        </span>
        <span className="academic-float border-primary/10 bg-card/65 text-primary/40 grid size-9 place-items-center rounded-xl border shadow-sm backdrop-blur [animation-delay:1.2s]">
          <FlaskConical className="size-4" />
        </span>
        <span className="academic-float border-primary/10 bg-card/65 text-primary/35 grid size-8 place-items-center rounded-xl border shadow-sm backdrop-blur [animation-delay:2.1s]">
          <Atom className="size-3.5" />
        </span>
      </div>

      {/* Little geometry doodle, bottom right. */}
      <svg
        viewBox="0 0 120 90"
        fill="none"
        className="text-primary/[0.09] absolute right-6 bottom-14 hidden size-24 lg:block"
      >
        <path
          d="M14 78 60 10l46 68H14Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path d="M38 78 60 44l22 34" stroke="currentColor" strokeWidth="1.2" />
        <path d="M14 78h92" stroke="currentColor" strokeWidth="1.4" />
      </svg>

      <div className="absolute right-8 bottom-6 hidden items-center gap-3 sm:flex">
        <span className="via-primary/25 h-px w-16 bg-gradient-to-r from-transparent to-transparent" />
        <span className="text-primary/35 font-mono text-[10px] tracking-[0.24em] uppercase">
          Learn · Explore · Apply
        </span>
        <Sigma className="text-primary/25 size-4" />
      </div>
    </div>
  );
}
