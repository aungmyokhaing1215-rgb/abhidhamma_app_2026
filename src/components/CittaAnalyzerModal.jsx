import { useMemo, useState } from "react";
import ModalShell from "./ModalShell";
import CittaEnrichedDetails from "./CittaEnrichedDetails";
import { useCrossRef } from "../lib/crossRefContext";
import { analyzeCitta, getCittaChoices } from "../lib/cittaAnalyzer";
import { toMyanmarDigits } from "../lib/content";

const choices = getCittaChoices();

const QUICK_PICKS = [
  { key: "1", label: "လောဘမူ ပထမစိတ်" },
  { key: "31", label: "မဟာကုသိုလ် ပထမစိတ်" },
  { key: "55", label: "ပထမဈာန် ကုသိုလ်စိတ်" },
];

function PropertyCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </span>
      <p className="myanmar-text mt-1 text-sm font-semibold text-ink">
        {value}
      </p>
    </div>
  );
}

function CetasikaGroups({ groups, tone = "gold", onSelect }) {
  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <div key={group.label}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {group.label}
            </p>
            <span className="text-[10px] text-slate-600">
              {toMyanmarDigits(group.items.length)}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect?.(item.id)}
                title="စေတသိက် အသေးစိတ် ကြည့်ရန်"
                className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                  tone === "gold"
                    ? "border-gold-500/25 bg-gold-500/10 hover:border-gold-500/60 hover:bg-gold-500/20"
                    : "border-slate-700/60 bg-slate-900/40 hover:border-gold-500/40 hover:bg-slate-800/70"
                }`}
              >
                <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                  {item.myanmar}
                </span>
                <span className="block text-[9px] tracking-wide text-slate-500">
                  {item.pali_roman}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CittaAnalyzerModal({
  onClose,
  initialCittaId = null,
}) {
  const crossRef = useCrossRef();
  const initialKey =
    initialCittaId != null &&
    choices.some((choice) => choice.key === String(initialCittaId))
      ? String(initialCittaId)
      : choices[0]?.key ?? "1";
  const [selectedKey, setSelectedKey] = useState(initialKey);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return choices;
    return choices.filter((choice) =>
      [
        choice.citta.myanmar,
        choice.citta.pali_roman,
        choice.categoryLabel,
        choice.subcategoryLabel,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [query]);

  const analysis = useMemo(() => analyzeCitta(selectedKey), [selectedKey]);

  return (
    <ModalShell
      eyebrow="Citta · Cetasika Lab"
      title="သရုပ်ခွဲ"
      onClose={onClose}
      maxWidth="max-w-6xl"
    >
      <div className="grid gap-4 lg:grid-cols-[19rem_1fr]">
        <aside className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-3">
          <label className="block">
            <span className="sr-only">စိတ်ကို ရှာရန်</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="စိတ်အမည် / Pali ရှာရန်…"
              className="w-full rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-2 text-sm text-ink placeholder:text-slate-600 focus:border-gold-500/50 focus:outline-none"
            />
          </label>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_PICKS.map((pick) => (
              <button
                key={pick.key}
                type="button"
                onClick={() => setSelectedKey(pick.key)}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                  selectedKey === pick.key
                    ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                    : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
                }`}
              >
                {pick.label}
              </button>
            ))}
          </div>

          <div className="no-scrollbar mt-3 max-h-56 space-y-1 overflow-y-auto pr-1 lg:max-h-[62vh]">
            {filtered.map((choice) => (
              <button
                key={choice.key}
                type="button"
                onClick={() => setSelectedKey(choice.key)}
                className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                  selectedKey === choice.key
                    ? "border-gold-500/40 bg-gold-500/10"
                    : "border-transparent hover:border-slate-700/70 hover:bg-slate-800/50"
                }`}
              >
                <span className="myanmar-text block text-xs font-medium text-slate-200">
                  {choice.citta.myanmar}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                  {choice.citta.pali_roman}
                </span>
              </button>
            ))}
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-slate-500">
                ရှာဖွေမှု မတွေ့ပါ။
              </p>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          {analysis ? (
            <>
              <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4 sm:p-5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  {analysis.choice.categoryLabel}
                </span>
                <h3 className="myanmar-text mt-1 text-lg font-bold text-ink">
                  {analysis.choice.citta.myanmar}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {analysis.choice.citta.pali_roman}
                </p>
                <p className="myanmar-text mt-1 text-[11px] text-slate-500">
                  {analysis.choice.citta.pali_myanmar}
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {analysis.properties.map((property) => (
                  <PropertyCard
                    key={property.label}
                    label={property.label}
                    value={property.value}
                  />
                ))}
              </div>

              <CittaEnrichedDetails enriched={analysis.enriched} />

              <div className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                      ယှဉ်သော စေတသိက်
                    </p>
                    <p className="myanmar-text mt-1 text-2xl font-extrabold text-cetasika-soft">
                      {toMyanmarDigits(analysis.total)}{" "}
                      <span className="text-xs font-medium text-slate-400">
                        ပါး (သမ္ပယောဂနည်း)
                      </span>
                    </p>
                  </div>
                  {analysis.optionalTotal > 0 ? (
                    <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
                      ရွေးချယ်နိုင် +{toMyanmarDigits(analysis.optionalTotal)}
                    </span>
                  ) : null}
                </div>

                <div className="mt-3">
                  <CetasikaGroups
                    groups={analysis.groups}
                    onSelect={crossRef.openCetasika}
                  />
                </div>

                {analysis.optionalGroups.length > 0 ? (
                  <div className="mt-4 border-t border-slate-700/60 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                      အခြေအနေအလိုက် ယှဉ်နိုင်သော စေတသိက်
                    </p>
                    <div className="mt-2 opacity-80">
                      <CetasikaGroups
                        groups={analysis.optionalGroups}
                        tone="slate"
                        onSelect={crossRef.openCetasika}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">စိတ်ကို ရွေးချယ်ပါ။</p>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
