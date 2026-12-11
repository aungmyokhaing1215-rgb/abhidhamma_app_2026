import { useState } from "react";
import { getVithimuttaGuideData, toMyanmarDigits } from "../lib/content";
import VithimuttaDetailModal from "./VithimuttaDetailModal";

const guide = getVithimuttaGuideData();

function FunctionCard({ fn, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(fn)}
      className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[9px] font-semibold text-gold-300">
          {fn.functionPali}
        </span>
        <span
          aria-hidden="true"
          className="text-sm text-slate-600 transition group-hover:text-gold-300"
        >
          →
        </span>
      </div>
      <h4 className="myanmar-text mt-2 text-sm font-semibold text-ink">
        {fn.nameMm}
      </h4>
      <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-slate-500">
        {fn.nameEn}
      </p>
      {fn.cittaRefs.length ? (
        <span className="mt-2 inline-flex w-fit rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-400">
          {toMyanmarDigits(fn.cittaRefs.length)} စိတ်
        </span>
      ) : null}
    </button>
  );
}

function CittaCard({ citta, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(citta)}
      className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[9px] font-semibold text-gold-300">
          id_89 {toMyanmarDigits(citta.id89 ?? "-")}
        </span>
        <span
          aria-hidden="true"
          className="text-sm text-slate-600 transition group-hover:text-gold-300"
        >
          →
        </span>
      </div>
      <h4 className="myanmar-text mt-2 text-sm font-semibold text-ink">
        {citta.myanmar}
      </h4>
      <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-slate-500">
        {citta.paliRoman}
      </p>
      {citta.functions.length ? (
        <span className="mt-2 flex flex-wrap gap-1">
          {citta.functions.map((fn) => (
            <span
              key={fn}
              className="rounded-full border border-cetasika/25 bg-cetasika/10 px-1.5 py-0.5 text-[9px] text-cetasika-soft"
            >
              {fn}
            </span>
          ))}
        </span>
      ) : null}
    </button>
  );
}

export default function VithimuttaEnrichedPanel() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Vīthimutta Enriched
            </p>
            <h3 className="myanmar-text mt-1 text-base font-bold text-ink">
              {guide.overview.termMm || "ဝီထိမုတ်ပိုင်း"}
            </h3>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {guide.overview.termPali} · {guide.overview.termEn}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
              ကိစ္စ {toMyanmarDigits(guide.functions.length)}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
              စိတ် {toMyanmarDigits(guide.cittas.length)}
            </span>
          </div>
        </div>
        {guide.overview.definition?.mm ? (
          <p className="myanmar-text mt-3 text-xs leading-relaxed text-slate-300">
            {guide.overview.definition.mm}
          </p>
        ) : null}
        {guide.overview.definition?.en ? (
          <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
            {guide.overview.definition.en}
          </p>
        ) : null}
      </section>

      <section>
        <h3 className="myanmar-text mb-2 text-sm font-bold text-ink">
          ဝီထိမုတ် ကိစ္စများ
        </h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          {guide.functions.map((fn) => (
            <FunctionCard
              key={fn.id}
              fn={fn}
              onSelect={(record) => setSelected({ record, kind: "function" })}
            />
          ))}
        </div>
      </section>

      <section>
        <h3 className="myanmar-text mb-2 text-sm font-bold text-ink">
          ဝီထိမုတ် စိတ်များ
        </h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          {guide.cittas.map((citta) => (
            <CittaCard
              key={citta.vithimuttaId}
              citta={citta}
              onSelect={(record) => setSelected({ record, kind: "citta" })}
            />
          ))}
        </div>
      </section>

      {selected ? (
        <VithimuttaDetailModal
          record={selected.record}
          kind={selected.kind}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
