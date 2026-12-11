import { useMemo, useState } from "react";
import { getRupaGuideData, toMyanmarDigits } from "../lib/content";
import RupaDetailModal from "./RupaDetailModal";

const guide = getRupaGuideData();

function RupaCard({ rupa, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(rupa)}
      className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-7 place-items-center rounded-full border border-gold-500/25 bg-gold-500/10 text-[10px] font-bold text-gold-300">
          {toMyanmarDigits(rupa.number)}
        </span>
        <span
          aria-hidden="true"
          className="text-sm text-slate-600 transition group-hover:text-gold-300"
        >
          →
        </span>
      </div>
      <h4 className="myanmar-text mt-2 text-sm font-semibold text-ink">
        {rupa.nameMm}
      </h4>
      <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-slate-500">
        {rupa.paliRoman}
      </p>
      <div className="mt-auto flex flex-wrap gap-1 pt-2">
        <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[9px] text-slate-500">
          {rupa.category}
        </span>
        {rupa.isNippanna ? (
          <span className="rounded-full border border-cetasika/25 bg-cetasika/10 px-1.5 py-0.5 text-[9px] text-cetasika-soft">
            နိပ္ပရုပ်
          </span>
        ) : null}
      </div>
    </button>
  );
}

export default function RupaEnrichedPanel() {
  const [activeOrigin, setActiveOrigin] = useState("all");
  const [selected, setSelected] = useState(null);

  const originsById = useMemo(
    () =>
      new Map(
        guide.origins.map((origin) => [
          origin.id.replace(/^orig_/, ""),
          origin,
        ]),
      ),
    [],
  );

  const visibleTypes = useMemo(
    () =>
      activeOrigin === "all"
        ? guide.types
        : guide.types.filter((rupa) =>
            rupa.origins.includes(activeOrigin),
          ),
    [activeOrigin],
  );

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Rūpa Enriched
            </p>
            <h3 className="myanmar-text mt-1 text-base font-bold text-ink">
              {guide.overview.termMm}
            </h3>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {guide.overview.termPali} · {guide.overview.termEn}
            </p>
          </div>
          <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
            ရုပ် {toMyanmarDigits(guide.types.length)}
          </span>
        </div>
        {guide.overview.definition?.mm ? (
          <p className="myanmar-text mt-3 text-xs leading-relaxed text-slate-300">
            {guide.overview.definition.mm}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveOrigin("all")}
            aria-pressed={activeOrigin === "all"}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
              activeOrigin === "all"
                ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
            }`}
          >
            အားလုံး
          </button>
          {guide.origins.map((origin) => {
            const key = origin.id.replace(/^orig_/, "");
            return (
              <button
                key={origin.id}
                type="button"
                onClick={() =>
                  setActiveOrigin((current) =>
                    current === key ? "all" : key,
                  )
                }
                aria-pressed={activeOrigin === key}
                className={`myanmar-text rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                  activeOrigin === key
                    ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                    : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
                }`}
              >
                {origin.nameMm}
              </button>
            );
          })}
        </div>

        {activeOrigin !== "all" && originsById.get(activeOrigin)?.definition?.mm ? (
          <p className="myanmar-text mt-2 rounded-xl border border-slate-700/50 bg-slate-900/30 px-3 py-2 text-[11px] text-slate-400">
            {originsById.get(activeOrigin).definition.mm}
          </p>
        ) : null}
      </section>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
        {visibleTypes.map((rupa) => (
          <RupaCard key={rupa.id} rupa={rupa} onSelect={setSelected} />
        ))}
      </div>

      {selected ? (
        <RupaDetailModal
          rupa={selected}
          origins={guide.origins}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
