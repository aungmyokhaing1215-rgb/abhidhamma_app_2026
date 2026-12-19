import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";
import { useCrossRef } from "../lib/crossRefContext";

function IdChips({ label, ids, onSelect }) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {label}
        </p>
        <span className="text-[10px] text-slate-500">
          {toMyanmarDigits(ids.length)}
        </span>
      </div>
      <div className="mt-1.5 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
        {ids.map((id) =>
          onSelect ? (
            <button
              key={label + "-" + id}
              type="button"
              onClick={() => onSelect(id)}
              className="rounded-md border border-gold-500/30 bg-gold-500/10 px-1.5 py-0.5 text-[10px] text-gold-300 transition hover:border-gold-500/60"
            >
              {String(id)}
            </button>
          ) : (
            <span
              key={label + "-" + id}
              className="rounded-md border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[10px] text-slate-400"
            >
              {String(id)}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export default function RupaDetailModal({ rupa, origins, onClose }) {
  const crossRef = useCrossRef();
  if (!rupa) return null;

  const originLabels = new Map(
    (origins ?? []).map((origin) => [
      origin.id.replace(/^orig_/, ""),
      origin.nameMm,
    ]),
  );

  return (
    <ModalShell
      eyebrow="Rūpa · Enriched"
      title="ရုပ်တရား အသေးစိတ်"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            ရွေးချယ်ထားသော အချက်
          </span>
          <h2 className="myanmar-text mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {rupa.nameMm}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{rupa.nameEn}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[10px] text-gold-300">
              ရုပ် {toMyanmarDigits(rupa.number)}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
              {rupa.paliRoman}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
              {rupa.category}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] ${
                rupa.isNippanna
                  ? "border-cetasika/30 bg-cetasika/10 text-cetasika-soft"
                  : "border-slate-700/60 bg-slate-900/40 text-slate-400"
              }`}
            >
              {rupa.isNippanna ? "နိပ္ပရုပ်ပါ" : "အနိပ္ပရုပ်"}
            </span>
          </div>
        </div>

        {rupa.definition?.mm || rupa.definition?.en ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              အဓိပ္ပာယ် ဖွင့်ဆိုချက်
            </p>
            {rupa.definition.mm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {rupa.definition.mm}
              </p>
            ) : null}
            {rupa.definition.en ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {rupa.definition.en}
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
            ဖြစ်ပေါ်ရာ အကြောင်းများ
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(rupa.origins ?? []).map((origin) => (
              <span
                key={origin}
                className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-300"
              >
                {originLabels.get(origin) ?? origin}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
            ဆက်စပ် တရားများ
          </p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <IdChips
              label="Citta IDs (89)"
              ids={rupa.linkedCittaIds89}
              onSelect={crossRef.openCitta}
            />
            <IdChips
              label="Cetasika IDs"
              ids={rupa.linkedCetasikaIds}
              onSelect={crossRef.openCetasika}
            />
            <IdChips
              label="Vīthimutta IDs"
              ids={rupa.linkedVithimuttaIds}
              onSelect={crossRef.openVithimutta}
            />
          </div>
        </section>
      </div>
    </ModalShell>
  );
}
