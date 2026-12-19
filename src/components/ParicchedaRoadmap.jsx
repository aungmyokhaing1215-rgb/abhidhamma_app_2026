import { useMemo, useState } from "react";
import { getAllParicchedas, getMatikaData } from "../lib/abhidhammaLoader";
import { phaseAccents, toMyanmarDigits } from "../lib/content";

const matika = getMatikaData();
const paricchedas = getAllParicchedas();

const allAccent = {
  dot: "bg-gold-400",
  text: "text-gold-300",
  border: "border-gold-500/30",
  soft: "bg-gold-500/10",
  bar: "accent-bar-gold",
};

const phaseIndexByNumber = new Map(
  matika.phases.map((phase, index) => [phase.number, index]),
);

function accentFor(pariccheda) {
  const index = phaseIndexByNumber.get(pariccheda.phaseNumber) ?? 0;
  return phaseAccents[index] ?? phaseAccents[0];
}

function ParicchedaCard({ pariccheda, onSelect, progress }) {
  const accent = accentFor(pariccheda);

  return (
    <button
      type="button"
      onClick={() => onSelect?.(pariccheda.number)}
      aria-label={`ပရိစ္ဆေဒ ${toMyanmarDigits(pariccheda.number)} ${pariccheda.nameMyanmar} — လေ့လာရန်`}
      className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-800/50 p-5 text-left backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-slate-500/60 hover:bg-slate-800/80 hover:shadow-[0_24px_60px_-30px_rgba(2,6,23,1)]"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 size-28 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-100 ${accent.soft}`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-x-5 bottom-0 h-[2px] rounded-full opacity-0 transition duration-300 group-hover:opacity-100 ${accent.bar}`}
      />

      <span className="relative flex items-start justify-between gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl border text-sm font-bold ${accent.border} ${accent.soft} ${accent.text}`}
        >
          {toMyanmarDigits(pariccheda.number)}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] font-medium text-slate-400">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${accent.dot}`}
          />
          {pariccheda.phase}
        </span>
      </span>

      <h3 className="relative mt-4 text-lg font-bold tracking-tight text-ink">
        {pariccheda.nameMyanmar}
      </h3>
      {pariccheda.titlePaliRoman ? (
        <p className="relative mt-0.5 truncate text-[11px] font-medium tracking-wide text-slate-500">
          {pariccheda.titlePaliRoman}
        </p>
      ) : null}

      {pariccheda.keyTopics ? (
        <p className="myanmar-text relative mt-3 line-clamp-3 text-xs leading-relaxed text-muted">
          {pariccheda.keyTopics}
        </p>
      ) : null}

      <span className="relative mt-4 flex flex-wrap gap-1.5">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${accent.border} ${accent.soft} ${accent.text}`}
        >
          အပိုင်း {toMyanmarDigits(pariccheda.counts.sections)}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/60 bg-slate-900/40 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
          အချက် {toMyanmarDigits(pariccheda.counts.items)}
        </span>
      </span>

      {progress ? (
        <span className="relative mt-3 block">
          <span className="myanmar-text flex items-center justify-between text-[10px] text-slate-500">
            <span>တိုးတက်မှု</span>
            <span className="font-semibold text-gold-300">
              {toMyanmarDigits(progress.overallPercent)}%
            </span>
          </span>
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-slate-700/60">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-[width] duration-500"
              style={{ width: progress.overallPercent + "%" }}
            />
          </span>
        </span>
      ) : null}

      <span className="relative mt-auto flex items-center justify-between gap-2 pt-4 text-xs font-semibold text-slate-400 transition group-hover:text-ink">
        လေ့လာရန်
        <span
          aria-hidden="true"
          className={`grid size-7 place-items-center rounded-full border ${accent.border} ${accent.soft} ${accent.text} transition duration-300 group-hover:translate-x-0.5`}
        >
          →
        </span>
      </span>
    </button>
  );
}

export default function ParicchedaRoadmap({
  onSelectPariccheda,
  chapterProgress = [],
}) {
  const [activePhase, setActivePhase] = useState(null);
  const progressByNumber = useMemo(
    () =>
      new Map(
        chapterProgress.map((chapter) => [chapter.number, chapter]),
      ),
    [chapterProgress],
  );

  const visibleParicchedas = useMemo(
    () =>
      activePhase === null
        ? paricchedas
        : paricchedas.filter(
            (pariccheda) => pariccheda.phaseNumber === activePhase,
          ),
    [activePhase],
  );

  const activePhaseData = matika.phases.find(
    (phase) => phase.number === activePhase,
  );
  const activeAccent = activePhaseData
    ? phaseAccents[phaseIndexByNumber.get(activePhaseData.number)] ??
      phaseAccents[0]
    : allAccent;

  const summaryText = activePhaseData
    ? activePhaseData.summary
    : `${matika.treatise.tradition ?? ""} — ပရိစ္ဆေဒ ${toMyanmarDigits(9)} ပိုင်းကို အဆင့်သုံးဆင့်ဖြင့် လေ့လာနိုင်ပါသည်။`;

  return (
    <section
      aria-labelledby="roadmap-title"
      className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7 lg:p-8"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold-500/10 blur-[100px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-nibbana/10 blur-[90px]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
              <span aria-hidden="true">✦</span>
              Study Roadmap
            </span>
            <h2
              id="roadmap-title"
              className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            >
              ပရိစ္ဆေဒ (၉) ပိုင်း Study Roadmap
            </h2>
            <p className="myanmar-text mt-1.5 max-w-2xl text-sm text-muted">
              ပရမတ္ထတရားများကို အဆင့်သုံးဆင့်ဖြင့် အစဉ်လိုက်
              လေ့လာနိုင်ရန် စီစဉ်ထားသော လမ်းညွှန်။
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-xs font-medium text-slate-300">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-gold-400 animate-pulse-gold"
            />
            ပရိစ္ဆေဒ (၉) ပိုင်း
          </span>
        </div>

        <div
          role="group"
          aria-label="ပရိစ္ဆေဒ လေ့လာရေးအဆင့် ရွေးချယ်ရန်"
          className="no-scrollbar -mx-1 mt-6 flex snap-x items-center gap-2 overflow-x-auto px-1 pb-1"
        >
          <button
            type="button"
            onClick={() => setActivePhase(null)}
            aria-pressed={activePhase === null}
            className={`inline-flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 ${
              activePhase === null
                ? `${allAccent.border} ${allAccent.soft} ${allAccent.text}`
                : "border-slate-700/70 bg-slate-800/50 text-slate-300 hover:border-gold-500/40 hover:text-white"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${allAccent.dot}`}
            />
            အားလုံး
            <span className="text-[10px] font-medium opacity-70">
              {toMyanmarDigits(paricchedas.length)}
            </span>
          </button>

          {matika.phases.map((phase) => {
            const index = phaseIndexByNumber.get(phase.number) ?? 0;
            const accent = phaseAccents[index] ?? phaseAccents[0];
            const isActive = activePhase === phase.number;

            return (
              <button
                key={phase.number}
                type="button"
                onClick={() => setActivePhase(phase.number)}
                aria-pressed={isActive}
                className={`inline-flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 ${
                  isActive
                    ? `${accent.border} ${accent.soft} ${accent.text}`
                    : "border-slate-700/70 bg-slate-800/50 text-slate-300 hover:border-slate-500/60 hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${accent.dot}`}
                />
                {phase.name}
                <span className="text-[10px] font-medium opacity-70">
                  {toMyanmarDigits(phase.numbers.length)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className={`mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 ${activeAccent.border} ${activeAccent.soft}`}
        >
          <span
            aria-hidden="true"
            className={`mt-1.5 size-2 shrink-0 rounded-full ${activeAccent.dot}`}
          />
          <p className="myanmar-text text-sm text-slate-300/90">
            {summaryText}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleParicchedas.map((pariccheda) => (
            <ParicchedaCard
              key={pariccheda.number}
              pariccheda={pariccheda}
              progress={progressByNumber.get(pariccheda.number)}
              onSelect={onSelectPariccheda}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
