import { useMemo, useState } from "react";
import { getVithiGuideData, toMyanmarDigits } from "../lib/content";
import VithiStageDetailModal from "./VithiStageDetailModal";

const guide = getVithiGuideData();

function StageCard({ stage, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(stage)}
      className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[9px] font-semibold text-gold-300">
          {stage.stageId}
        </span>
        <span
          aria-hidden="true"
          className="text-sm text-slate-600 transition group-hover:text-gold-300"
        >
          →
        </span>
      </div>
      <h4 className="myanmar-text mt-2 text-sm font-semibold text-ink">
        {stage.myanmar}
      </h4>
      <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-slate-500">
        {stage.paliRoman} · {stage.english}
      </p>
    </button>
  );
}

export default function VithiEnrichedPanel() {
  const [selectedStage, setSelectedStage] = useState(null);

  const stageByCode = useMemo(() => {
    const map = new Map();
    for (const stage of guide.stages) {
      if (!map.has(stage.code)) map.set(stage.code, stage);
    }
    return map;
  }, []);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Vīthi Enriched
            </p>
            <h3 className="myanmar-text mt-1 text-base font-bold text-ink">
              {guide.chapter?.mm ?? "ဝီထိပိုင်း"} · ဝီထိအဆင့်များ
            </h3>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {guide.chapter?.pali ?? "Vīthisaṅgahavibhāgo"} ·{" "}
              {guide.chapter?.en ?? "Compendium of the Cognitive Process"}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
              အဆင့် {toMyanmarDigits(guide.stages.length)}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
              ဝီထိအမျိုးအစား {toMyanmarDigits(guide.processTypes.length)}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="myanmar-text text-sm font-bold text-ink">
          ဝီထိအမျိုးအစားများ
        </h3>
        {guide.processTypes.map((process) => (
          <article
            key={process.processId}
            className="rounded-2xl border border-slate-700/60 border-l-[3px] border-l-gold-500 bg-slate-800/40 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="myanmar-text text-sm font-semibold text-ink">
                  {process.myanmar}
                </h4>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  {process.paliRoman} · {process.english}
                </p>
              </div>
              {process.momentCount > 0 ? (
                <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[10px] font-semibold text-gold-300">
                  {toMyanmarDigits(process.momentCount)} ခဏ
                </span>
              ) : null}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {process.sequenceCodes.map((code, index) => {
                const stage = stageByCode.get(code);
                return (
                  <button
                    key={process.processId + "-" + code + "-" + index}
                    type="button"
                    onClick={() => stage && setSelectedStage(stage)}
                    title={stage?.myanmar ?? code}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700/50 bg-slate-900/40 px-2 py-1 text-[10px] text-slate-400 transition hover:border-gold-500/40 hover:text-gold-300"
                  >
                    <span className="text-slate-600">
                      {toMyanmarDigits(index + 1)}
                    </span>
                    {stage?.paliRoman ?? code}
                  </button>
                );
              })}
            </div>

            {process.definition?.mm ? (
              <details className="mt-2.5">
                <summary className="cursor-pointer text-[10px] font-medium text-slate-500 transition hover:text-slate-300">
                  အဓိပ္ပာယ် ဖွင့်ဆိုချက်
                </summary>
                <p className="myanmar-text mt-1.5 text-xs leading-relaxed text-slate-400">
                  {process.definition.mm}
                </p>
                {process.definition.en ? (
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                    {process.definition.en}
                  </p>
                ) : null}
              </details>
            ) : null}
          </article>
        ))}
      </section>

      <section>
        <h3 className="myanmar-text mb-2 text-sm font-bold text-ink">
          ဝီထိအဆင့် တစ်ဆင့်ချင်း
        </h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          {guide.stages.map((stage) => (
            <StageCard
              key={stage.stageId}
              stage={stage}
              onSelect={setSelectedStage}
            />
          ))}
        </div>
      </section>

      {selectedStage ? (
        <VithiStageDetailModal
          stage={selectedStage}
          onClose={() => setSelectedStage(null)}
        />
      ) : null}
    </div>
  );
}
