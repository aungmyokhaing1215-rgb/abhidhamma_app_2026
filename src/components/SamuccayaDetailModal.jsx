import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";
import { useCrossRef } from "../lib/crossRefContext";

function LinkList({ title, items, onSelect }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        {title}
      </p>
      <div className="mt-1.5 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
        {items.map((item, index) =>
          onSelect && typeof item === "number" ? (
            <button
              key={title + "-" + index}
              type="button"
              onClick={() => onSelect(item)}
              className="rounded-md border border-gold-500/30 bg-gold-500/10 px-1.5 py-0.5 text-[10px] text-gold-300 transition hover:border-gold-500/60"
            >
              {toMyanmarDigits(item)}
            </button>
          ) : (
            <span
              key={title + "-" + index}
              className="rounded-md border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[10px] text-slate-400"
            >
              {typeof item === "number" ? toMyanmarDigits(item) : String(item)}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export default function SamuccayaDetailModal({
  category,
  cittaIndex,
  onClose,
  eyebrow = "Samuccaya · Enriched",
  title = "သမုစ္စည်းတရား အသေးစိတ်",
}) {
  const crossRef = useCrossRef();
  if (!category) return null;

  const links = category.links ?? {};
  const cittaIndexKeys = Array.isArray(links.citta_index_keys)
    ? links.citta_index_keys
    : [];
  const relatedCitta89 = Array.isArray(links.related_id_89)
    ? links.related_id_89
    : typeof links.related_id_89 === "string"
      ? [links.related_id_89]
      : null;
  const relatedCitta121 = Array.isArray(links.related_id_121)
    ? links.related_id_121
    : typeof links.related_id_121 === "string"
      ? [links.related_id_121]
      : null;

  return (
    <ModalShell
      eyebrow={eyebrow}
      title={title}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            ရွေးချယ်ထားသော အချက်
          </span>
          <h2 className="myanmar-text mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {category.myanmar}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{category.english}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[10px] text-gold-300">
              {category.paliRoman}
            </span>
            <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
              {category.division?.mm}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
              {toMyanmarDigits(category.count)} တရား
            </span>
          </div>
        </div>

        {category.definition?.mm || category.definition?.en ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              အဓိပ္ပာယ် ဖွင့်ဆိုချက်
            </p>
            {category.definition.mm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {category.definition.mm}
              </p>
            ) : null}
            {category.definition.en ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {category.definition.en}
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
              ပါဝင်သော တရားများ
            </p>
            <span className="text-[10px] text-slate-500">
              {toMyanmarDigits(category.items.length)}
            </span>
          </div>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {category.items.map((item, index) => (
              <li
                key={(item.pali || item.mm) + "-" + index}
                className="rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5"
              >
                <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                  {item.mm || item.en || item.pali}
                </span>
                <span className="block text-[9px] leading-relaxed text-slate-500">
                  {[item.pali, item.en].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
            ဆက်စပ်မှုများ
          </p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <LinkList
              title="Citta IDs (89)"
              items={relatedCitta89}
              onSelect={crossRef.openCitta}
            />
            <LinkList
              title="Citta IDs (121)"
              items={relatedCitta121}
              onSelect={crossRef.openCitta}
            />
            <LinkList
              title="Cetasikas (Pali)"
              items={links.related_cetasikas_pali}
            />
            <LinkList
              title="Cetasikas (Myanmar)"
              items={links.related_cetasikas_mm}
            />
          </div>
          {cittaIndexKeys.length ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {cittaIndexKeys.map((key) => (
                <span
                  key={key}
                  className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2 py-0.5 text-[10px] text-slate-400"
                >
                  {cittaIndex?.[key]?.label_mm ?? key}
                </span>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </ModalShell>
  );
}
