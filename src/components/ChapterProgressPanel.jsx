import { toMyanmarDigits } from "../lib/content";

export default function ChapterProgressPanel({
  chapters = [],
  onSelectPariccheda,
}) {
  if (!chapters.length) return null;

  return (
    <section
      aria-labelledby="chapter-progress-title"
      className="glass-card relative overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-gold-500/10 blur-[80px]"
      />

      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-300">
            <span aria-hidden="true">◫</span>
            Per-Chapter Progress
          </span>
          <h2
            id="chapter-progress-title"
            className="mt-1.5 text-lg font-bold tracking-tight text-ink"
          >
            ပရိစ္ဆေဒအလိုက် တိုးတက်မှု
          </h2>
          <p className="myanmar-text mt-1 text-xs text-muted">
            ဖတ်ပြီးသော အပိုင်း/စာမျက်နှာများနှင့် Quiz ရလဒ်များအပေါ်
            အခြေခံ၍ တွက်ချက်ထားသည်။
          </p>
        </div>
        <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-3 py-1.5 text-[10px] text-slate-400">
          ပရိစ္ဆေဒ {toMyanmarDigits(chapters.length)} ပိုင်း
        </span>
      </div>

      <div className="relative mt-4 space-y-2">
        {chapters.map((chapter) => (
          <button
            key={chapter.number}
            type="button"
            onClick={() => onSelectPariccheda?.(chapter.number)}
            aria-label={`ပရိစ္ဆေဒ ${toMyanmarDigits(chapter.number)} ${chapter.nameMyanmar} — တိုးတက်မှု ${toMyanmarDigits(chapter.overallPercent)}%`}
            className="group flex w-full flex-col gap-3 rounded-2xl border border-slate-700/50 bg-slate-900/30 p-4 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60 sm:flex-row sm:items-center"
          >
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-sm font-bold text-gold-300">
                {toMyanmarDigits(chapter.number)}
              </span>
              <span className="min-w-0">
                <span className="myanmar-text block truncate text-sm font-semibold text-slate-200 group-hover:text-ink">
                  {chapter.nameMyanmar}
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                  <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-950/40 px-2 py-0.5">
                    အပိုင်း {toMyanmarDigits(chapter.readSections)} /{" "}
                    {toMyanmarDigits(chapter.totalSections)}
                  </span>
                  <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-950/40 px-2 py-0.5">
                    စာမျက်နှာ {toMyanmarDigits(chapter.readPages)} /{" "}
                    {toMyanmarDigits(chapter.totalPages)}
                  </span>
                  <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-950/40 px-2 py-0.5">
                    Quiz {toMyanmarDigits(chapter.quizPercent)}%
                    {chapter.quizAttempted > 0
                      ? " (" +
                        toMyanmarDigits(chapter.quizCorrect) +
                        "/" +
                        toMyanmarDigits(chapter.quizAttempted) +
                        ")"
                      : ""}
                  </span>
                </span>
              </span>
            </span>

            <span className="flex w-full shrink-0 items-center gap-3 sm:w-52">
              <span className="min-w-0 flex-1">
                <span className="block h-2 overflow-hidden rounded-full bg-slate-800">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 transition-[width] duration-500"
                    style={{ width: chapter.overallPercent + "%" }}
                  />
                </span>
                <span className="myanmar-text mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>
                    အပိုင်း {toMyanmarDigits(chapter.sectionPercent)}%
                  </span>
                  <span>
                    စာမျက်နှာ {toMyanmarDigits(chapter.pagePercent)}%
                  </span>
                </span>
              </span>
              <span className="w-11 text-right text-sm font-bold text-gold-300">
                {toMyanmarDigits(chapter.overallPercent)}%
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
