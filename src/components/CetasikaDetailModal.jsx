import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";

const FOUR_FOLD_LABELS = [
  { key: "lakkhana", mm: "လက္ခဏာ", en: "Lakkhaṇa" },
  { key: "rasa", mm: "ရသ", en: "Rasa" },
  { key: "paccupatthana", mm: "ပစ္စုပဋ္ဌာန်", en: "Paccupaṭṭhāna" },
  { key: "padatthana", mm: "ပဒဌာန", en: "Padaṭṭhāna" },
];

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

export default function CetasikaDetailModal({ cetasika, onClose }) {
  if (!cetasika) return null;

  const title = cetasika.paliMyanmar
    ? cetasika.paliMyanmar + "စေတသိက်"
    : cetasika.myanmar;
  const shortDescMm = cetasika.shortDesc?.mm ?? "";
  const shortDescEn = cetasika.shortDesc?.en ?? "";
  const definitionMm = cetasika.definition?.mm ?? "";
  const definitionEn = cetasika.definition?.en ?? "";
  const exampleMm = cetasika.everydayExample?.mm ?? "";
  const exampleEn = cetasika.everydayExample?.en ?? "";
  const associated = cetasika.associatedCittas ?? null;

  return (
    <ModalShell
      eyebrow="Cetasika · Mental Factor"
      title="စေတသိက် အသေးစိတ်"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            ရွေးချယ်ထားသော အချက်
          </span>
          <h2 className="myanmar-text mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {title}
          </h2>
          {cetasika.myanmar ? (
            <p className="myanmar-text mt-1 text-sm text-slate-400">
              {cetasika.myanmar}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {cetasika.category?.mm ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                {cetasika.category.mm}
              </span>
            ) : null}
            {cetasika.subgroup?.mm ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                {cetasika.subgroup.mm}
              </span>
            ) : null}
          </div>
        </div>

        <dl className="grid gap-2 sm:grid-cols-2">
          <FieldRow label="ပါဠိ (မြန်မာစာ)">
            <span className="myanmar-text">{cetasika.paliMyanmar}</span>
          </FieldRow>
          <FieldRow label="PALI (ROMAN)">
            <span>{cetasika.paliRoman}</span>
          </FieldRow>
          <FieldRow label="English">
            <span>{cetasika.english}</span>
          </FieldRow>
          <FieldRow label="မြန်မာအဓိပ္ပာယ်">
            <span className="myanmar-text">{cetasika.myanmar}</span>
          </FieldRow>
        </dl>

        {shortDescMm || shortDescEn ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
              အနှစ်ချုပ်
            </p>
            {shortDescMm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {shortDescMm}
              </p>
            ) : null}
            {shortDescEn ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {shortDescEn}
              </p>
            ) : null}
          </section>
        ) : null}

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

        {FOUR_FOLD_LABELS.some(
          (entry) => cetasika.fourFold?.[entry.key]?.mm,
        ) ? (
          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              လေးပါး ခွဲခြမ်းစိတ်ဖြာချက်
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {FOUR_FOLD_LABELS.map((entry) => {
                const value = cetasika.fourFold?.[entry.key];
                if (!value?.mm && !value?.en) return null;
                return (
                  <div
                    key={entry.key}
                    className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {entry.mm} · {entry.en}
                    </p>
                    {value.mm ? (
                      <p className="myanmar-text mt-1 text-xs leading-relaxed text-slate-200">
                        {value.mm}
                      </p>
                    ) : null}
                    {value.en ? (
                      <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                        {value.en}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {exampleMm || exampleEn ? (
          <section className="rounded-2xl border border-gold-500/20 bg-gold-500/5 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              နေ့စဉ်ဘဝ ဥပမာ
            </p>
            {exampleMm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {exampleMm}
              </p>
            ) : null}
            {exampleEn ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {exampleEn}
              </p>
            ) : null}
          </section>
        ) : null}

        {associated ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                ယှဉ်သော စိတ်များ
              </p>
              <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-400">
                {toMyanmarDigits(associated.count_89 ?? 0)} /{" "}
                {toMyanmarDigits(associated.count_121 ?? 0)}
              </span>
            </div>
            {associated.summary?.mm ? (
              <p className="myanmar-text mt-1.5 text-sm text-slate-200">
                {associated.summary.mm}
              </p>
            ) : null}
            {associated.summary?.en ? (
              <p className="mt-1 text-xs text-slate-500">
                {associated.summary.en}
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    </ModalShell>
  );
}
