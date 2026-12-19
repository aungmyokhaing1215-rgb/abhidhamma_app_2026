import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";
import { useCrossRef } from "../lib/crossRefContext";

function CountChips({ title, ids, onSelect }) {
  if (!Array.isArray(ids) || ids.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {title}
        </p>
        <span className="text-[10px] text-slate-500">
          {toMyanmarDigits(ids.length)}
        </span>
      </div>
      <div className="mt-1.5 flex max-h-28 flex-wrap gap-1 overflow-y-auto">
        {ids.map((id) =>
          onSelect ? (
            <button
              key={title + "-" + id}
              type="button"
              onClick={() => onSelect(id)}
              className="rounded-md border border-gold-500/30 bg-gold-500/10 px-1.5 py-0.5 text-[10px] text-gold-300 transition hover:border-gold-500/60 hover:text-gold-200"
            >
              {toMyanmarDigits(id)}
            </button>
          ) : (
            <span
              key={title + "-" + id}
              className="rounded-md border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[10px] text-slate-400"
            >
              {toMyanmarDigits(id)}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export default function VithiStageDetailModal({ stage, onClose }) {
  const crossRef = useCrossRef();
  if (!stage) return null;

  const definitionMm = stage.definition?.mm ?? "";
  const definitionEn = stage.definition?.en ?? "";
  const linked = stage.linkedIds ?? {};
  const pakinnakaRefs =
    linked.pakinnaka_refs && typeof linked.pakinnaka_refs === "object"
      ? Object.entries(linked.pakinnaka_refs)
      : [];

  return (
    <ModalShell
      eyebrow="Vīthi · Enriched"
      title="ဝီထိအဆင့် အသေးစိတ်"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            ရွေးချယ်ထားသော အချက်
          </span>
          <h2 className="myanmar-text mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {stage.myanmar}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{stage.english}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {stage.stageId ? (
              <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
                {stage.stageId}
              </span>
            ) : null}
            {stage.code ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 font-mono text-[10px] text-slate-400">
                {stage.code}
              </span>
            ) : null}
            {stage.paliRoman ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                {stage.paliRoman}
              </span>
            ) : null}
          </div>
        </div>

        {definitionMm || definitionEn ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              အဓိပ္ပာယ် ဖွင့်ဆိုချက်
            </p>
            {definitionMm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {definitionMm}
              </p>
            ) : null}
            {definitionEn ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {definitionEn}
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
            ဆက်စပ် တရားများ
          </p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <CountChips
              title="Citta IDs (89)"
              ids={linked.citta_id_89}
              onSelect={crossRef.openCitta}
            />
            <CountChips
              title="Citta IDs (121)"
              ids={linked.citta_id_121}
              onSelect={crossRef.openCitta}
            />
            <CountChips
              title="Cetasika IDs"
              ids={linked.cetasika_ids}
              onSelect={crossRef.openCetasika}
            />
            {pakinnakaRefs.length ? (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Pakiṇṇaka Refs
                </p>
                <div className="mt-1.5 space-y-1">
                  {pakinnakaRefs.map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5"
                    >
                      <span className="block text-[9px] uppercase tracking-[0.14em] text-slate-500">
                        {key}
                      </span>
                      <span className="block text-[10px] text-slate-300">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </ModalShell>
  );
}
