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
              className="rounded-md border border-gold-500/30 bg-gold-500/10 px-1.5 py-0.5 text-[10px] text-gold-300 transition hover:border-gold-500/60 hover:text-gold-200"
            >
              {toMyanmarDigits(id)}
            </button>
          ) : (
            <span
              key={label + "-" + id}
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

export default function VithimuttaDetailModal({ record, kind, onClose }) {
  const crossRef = useCrossRef();
  if (!record) return null;

  const isFunction = kind === "function";
  const title = isFunction ? record.nameMm : record.myanmar;
  const subtitle = isFunction ? record.functionPali : record.paliRoman;
  const english = isFunction ? record.nameEn : record.english;
  const definition = record.definition ?? { en: "", mm: "" };

  return (
    <ModalShell
      eyebrow="Vīthimutta · Enriched"
      title={isFunction ? "ဝီထိမုတ်ကိစ္စ အသေးစိတ်" : "ဝီထိမုတ်စိတ် အသေးစိတ်"}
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
          {english ? (
            <p className="mt-1 text-sm text-slate-400">{english}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {subtitle ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                {subtitle}
              </span>
            ) : null}
            {record.id89 != null ? (
              <button
                type="button"
                onClick={() => crossRef.openCitta(record.id89)}
                className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[10px] text-gold-300 transition hover:border-gold-500/60"
              >
                id_89 {toMyanmarDigits(record.id89)}
              </button>
            ) : null}
            {record.id121 != null && record.id121 !== record.id89 ? (
              <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
                id_121 {toMyanmarDigits(record.id121)}
              </span>
            ) : null}
            {!isFunction && Array.isArray(record.functions)
              ? record.functions.map((fn) => (
                  <span
                    key={fn}
                    className="rounded-full border border-cetasika/30 bg-cetasika/10 px-2.5 py-1 text-[10px] text-cetasika-soft"
                  >
                    {fn}
                  </span>
                ))
              : null}
          </div>
        </div>

        {definition.mm || definition.en ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              အဓိပ္ပာယ် ဖွင့်ဆိုချက်
            </p>
            {definition.mm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {definition.mm}
              </p>
            ) : null}
            {definition.en ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {definition.en}
              </p>
            ) : null}
          </section>
        ) : null}

        {!isFunction && (record.role?.mm || record.role?.en) ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
              ဝီထိမုတ် အခန်းကဏ္ဍ
            </p>
            {record.role?.mm ? (
              <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
                {record.role.mm}
              </p>
            ) : null}
            {record.role?.en ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {record.role.en}
              </p>
            ) : null}
          </section>
        ) : null}

        {isFunction && Array.isArray(record.cittaRefs) && record.cittaRefs.length ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                သက်ဆိုင်သော စိတ်များ
              </p>
              <span className="text-[10px] text-slate-500">
                {toMyanmarDigits(record.cittaRefs.length)}
              </span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {record.cittaRefs.map((ref, index) => (
                <li
                  key={(ref.id89 ?? "ref") + "-" + index}
                  className="rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5"
                >
                  {ref.id89 != null ? (
                    <button
                      type="button"
                      onClick={() => crossRef.openCitta(ref.id89)}
                      className="text-[10px] font-medium text-gold-300 transition hover:text-gold-200"
                    >
                      id_89 {toMyanmarDigits(ref.id89 ?? "-")} · id_121{" "}
                      {toMyanmarDigits(ref.id121 ?? "-")} →
                    </button>
                  ) : (
                    <span className="text-[10px] font-medium text-gold-300">
                      id_89 {toMyanmarDigits(ref.id89 ?? "-")} · id_121{" "}
                      {toMyanmarDigits(ref.id121 ?? "-")}
                    </span>
                  )}
                  {ref.roleNoteMm ? (
                    <p className="myanmar-text mt-0.5 text-[11px] text-slate-300">
                      {ref.roleNoteMm}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {Array.isArray(record.cetasikaIds) && record.cetasikaIds.length ? (
          <section className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
              ယှဉ်သော စေတသိက်
            </p>
            <div className="mt-2">
              <IdChips
                label="Cetasika IDs"
                ids={record.cetasikaIds}
                onSelect={crossRef.openCetasika}
              />
            </div>
          </section>
        ) : null}
      </div>
    </ModalShell>
  );
}
