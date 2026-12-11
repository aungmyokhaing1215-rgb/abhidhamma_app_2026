import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";

function FieldRow({ label, children }) {
  if (!children) return null;
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-950/30 px-3 py-2.5">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-slate-200">{children}</dd>
    </div>
  );
}

export default function PakinnakaDetailModal({ item, section, onClose }) {
  if (!item) return null;

  return (
    <ModalShell
      eyebrow="Pakiṇṇaka · Enriched"
      title="ပကိဏ်းတရား အသေးစိတ်"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            ရွေးချယ်ထားသော အချက်
          </span>
          <h2 className="myanmar-text mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {item.nameMy || item.paliMyanmar}
          </h2>
          {item.nameEn ? (
            <p className="mt-1 text-sm text-slate-400">{item.nameEn}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.code ? (
              <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
                {item.code}
              </span>
            ) : null}
            {section?.titleMy ? (
              <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                {section.titleMy}
              </span>
            ) : null}
            {item.categoryType ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] capitalize text-slate-400">
                {item.categoryType}
              </span>
            ) : null}
          </div>
        </div>

        <dl className="grid gap-2 sm:grid-cols-2">
          <FieldRow label="ပါဠိ (မြန်မာစာ)">
            {item.paliMyanmar ? (
              <span className="myanmar-text">{item.paliMyanmar}</span>
            ) : null}
          </FieldRow>
          <FieldRow label="PALI (ROMAN)">
            {item.paliRoman ? <span>{item.paliRoman}</span> : null}
          </FieldRow>
          <FieldRow label="မြန်မာအဓိပ္ပာယ်">
            {item.meaningMy ? (
              <span className="myanmar-text">{item.meaningMy}</span>
            ) : null}
          </FieldRow>
          <FieldRow label="English Meaning">
            {item.meaningEn ? (
              <span className="text-slate-400">{item.meaningEn}</span>
            ) : null}
          </FieldRow>
        </dl>

        {item.associatedCittaCount > 0 ||
        item.associatedCittasMy ||
        item.associatedCittasEn ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                ယှဉ်သော စိတ်များ
              </p>
              {item.associatedCittaCount > 0 ? (
                <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-400">
                  {toMyanmarDigits(item.associatedCittaCount)} စိတ်
                </span>
              ) : null}
            </div>
            {item.associatedCittasMy ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {item.associatedCittasMy}
              </p>
            ) : null}
            {item.associatedCittasEn ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {item.associatedCittasEn}
              </p>
            ) : null}
          </section>
        ) : null}

        {item.note ? (
          <section className="rounded-2xl border border-gold-500/20 bg-gold-500/5 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              မှတ်ချက်
            </p>
            <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
              {item.note}
            </p>
          </section>
        ) : null}
      </div>
    </ModalShell>
  );
}
