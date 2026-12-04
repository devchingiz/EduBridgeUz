import { Atom, BookOpen, Globe2, GraduationCap } from "lucide-react";

/**
 * Decorative, non-interactive academic backdrop for the dashboard hero.
 * It stays purely presentational so the surrounding page remains accessible.
 */
export function AcademicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="academic-grid absolute inset-0 opacity-60" />
      <div className="bg-primary/10 absolute -top-28 -right-24 size-80 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-24 size-72 rounded-full bg-sky-400/10 blur-3xl" />

      <svg
        viewBox="0 0 260 260"
        fill="none"
        className="text-primary/[0.07] absolute -top-14 -right-12 size-[22rem] sm:-top-16 sm:-right-8 sm:size-[26rem]"
      >
        <path
          d="M28 96 130 50l102 46-102 46L28 96Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M60 116v46c0 25 140 25 140 0v-46"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M232 96v58"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="232" cy="164" r="7" stroke="currentColor" strokeWidth="2" />
        <path
          d="M94 78c14 10 58 10 72 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="absolute top-8 right-8 hidden items-center gap-2 xl:flex">
        <span className="academic-float border-primary/10 bg-card/65 text-primary/45 grid size-10 place-items-center rounded-2xl border shadow-sm backdrop-blur">
          <BookOpen className="size-4" />
        </span>
        <span className="academic-float border-primary/10 bg-card/65 text-primary/40 grid size-9 place-items-center rounded-xl border shadow-sm backdrop-blur [animation-delay:1.2s]">
          <Globe2 className="size-4" />
        </span>
        <span className="academic-float border-primary/10 bg-card/65 text-primary/35 grid size-8 place-items-center rounded-xl border shadow-sm backdrop-blur [animation-delay:2.1s]">
          <Atom className="size-3.5" />
        </span>
      </div>

      <div className="absolute right-8 bottom-6 hidden items-center gap-3 sm:flex">
        <span className="via-primary/25 h-px w-16 bg-gradient-to-r from-transparent to-transparent" />
        <span className="text-primary/35 font-mono text-[10px] tracking-[0.24em] uppercase">
          Learn · Explore · Apply
        </span>
        <GraduationCap className="text-primary/25 size-4" />
      </div>
    </div>
  );
}
