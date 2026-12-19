import { ArrowRightIcon, ConceptMapIcon } from "./Icons";

export default function ConceptMapBanner({ onExplore, onOpenFramework }) {
  return (
    <section
      aria-labelledby="concept-map-title"
      className="glass-card group relative overflow-hidden rounded-2xl px-5 py-5 transition duration-300 hover:border-nibbana/35 sm:px-6 sm:py-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-1/2 size-48 -translate-y-1/2 rounded-full bg-nibbana/20 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-nibbana/8 to-transparent"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-nibbana/30 bg-gradient-to-br from-nibbana/25 to-nibbana/5 text-nibbana-soft shadow-[0_0_26px_-8px_rgba(99,102,241,0.65)] transition duration-300 group-hover:border-nibbana/50 group-hover:text-white">
            <ConceptMapIcon className="size-7" />
          </span>

          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-nibbana-soft/80">
              Concept Map
            </span>
            <h2
              id="concept-map-title"
              className="mt-1 text-balance text-base font-bold tracking-tight text-ink sm:text-lg"
            >
              အဘိဓမ္မာ (၉) ပိုင်း ဆက်စပ်မှုပြ ဇယား (Concept Map)
            </h2>
            <p className="myanmar-text mt-1.5 max-w-2xl text-sm text-muted">
              ပရမတ္ထတရား လေးပါးနှင့် ပရိစ္ဆေဒ (၉) ပိုင်း ဆက်စပ်ပုံကို
              တစ်နေရာတည်းတွင် မြင်သာစွာ လေ့လာနိုင်ပါသည်။
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onExplore}
            aria-label="Concept Map ကို လေ့လာရန်"
            className="group/cta inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-nibbana/40 bg-nibbana/15 px-4 py-2.5 text-sm font-semibold text-nibbana-soft transition duration-200 hover:-translate-y-0.5 hover:border-nibbana/60 hover:bg-nibbana/25 hover:text-white active:translate-y-0 sm:self-auto"
          >
            Explore
            <ArrowRightIcon className="size-4 transition duration-300 group-hover/cta:translate-x-0.5" />
          </button>
          {onOpenFramework ? (
            <button
              type="button"
              onClick={onOpenFramework}
              aria-label="Abhidhamma Conceptual Framework ကို လေ့လာရန်"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-2.5 text-sm font-semibold text-gold-300 transition duration-200 hover:-translate-y-0.5 hover:border-gold-400/70 hover:bg-gold-500/20 hover:text-gold-200 active:translate-y-0"
            >
              Framework
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
