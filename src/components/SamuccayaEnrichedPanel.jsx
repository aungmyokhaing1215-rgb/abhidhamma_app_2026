import { useMemo, useState } from "react";
import { getSamuccayaGuideData, toMyanmarDigits } from "../lib/content";
import SamuccayaDetailModal from "./SamuccayaDetailModal";

const guide = getSamuccayaGuideData();

const COUNT_LABELS = [
  { key: "samuccaya_categories_included", label: "အစုအုပ်စု" },
  { key: "bodhipakkhiya_total_standard", label: "ဗောဓိပက္ခိယ" },
  { key: "khandha_standard", label: "ခန္ဓာ" },
  { key: "ayatana_standard", label: "အာယတန" },
  { key: "dhatu_standard", label: "ဓာတ်" },
  { key: "sacca_standard", label: "သစ္စာ" },
];

function CategoryCard({ category, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="myanmar-text rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[9px] font-medium text-gold-300">
          {category.division?.mm}
        </span>
        <span
          aria-hidden="true"
          className="text-sm text-slate-600 transition group-hover:text-gold-300"
        >
          →
        </span>
      </div>
      <h4 className="myanmar-text mt-2 line-clamp-2 text-sm font-semibold text-ink">
        {category.myanmar}
      </h4>
      <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-slate-500">
        {category.paliRoman} · {category.english}
      </p>
      <div className="mt-auto flex flex-wrap gap-1 pt-2">
        <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[9px] text-slate-500">
          {toMyanmarDigits(category.count)} တရား
        </span>
        {category.items.slice(0, 2).map((item) => (
          <span
            key={(item.pali || item.mm) + "-chip"}
            className="myanmar-text max-w-full truncate rounded-full border border-slate-700/60 bg-slate-900/50 px-1.5 py-0.5 text-[9px] text-slate-500"
          >
            {item.mm || item.en || item.pali}
          </span>
        ))}
      </div>
    </button>
  );
}

export default function SamuccayaEnrichedPanel() {
  const [activeDivision, setActiveDivision] = useState("all");
  const [selected, setSelected] = useState(null);

  const divisions = useMemo(() => {
    const map = new Map();
    for (const category of guide.categories) {
      const key = category.division?.pali ?? "other";
      if (!map.has(key)) map.set(key, category.division);
    }
    return [...map.entries()];
  }, []);

  const visibleCategories = useMemo(
    () =>
      activeDivision === "all"
        ? guide.categories
        : guide.categories.filter(
            (category) => category.division?.pali === activeDivision,
          ),
    [activeDivision],
  );

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Samuccaya Enriched
            </p>
            <h3 className="myanmar-text mt-1 text-base font-bold text-ink">
              {guide.chapter?.mm ?? "သမုစ္စည်းပိုင်း"} · အနှစ်ချုပ်
            </h3>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {guide.chapter?.pali} · {guide.chapter?.en}
            </p>
          </div>
          <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
            အစု {toMyanmarDigits(guide.categories.length)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {COUNT_LABELS.map((item) => {
            const value = guide.counts?.[item.key];
            if (typeof value !== "number") return null;
            return (
              <span
                key={item.key}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400"
              >
                <span className="myanmar-text">{item.label}</span>
                <span className="font-semibold text-gold-300">
                  {toMyanmarDigits(value)}
                </span>
              </span>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveDivision("all")}
            aria-pressed={activeDivision === "all"}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
              activeDivision === "all"
                ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
            }`}
          >
            အားလုံး
          </button>
          {divisions.map(([key, division]) => (
            <button
              key={key}
              type="button"
              onClick={() =>
                setActiveDivision((current) =>
                  current === key ? "all" : key,
                )
              }
              aria-pressed={activeDivision === key}
              className={`myanmar-text rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                activeDivision === key
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              {division.mm}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map((category) => (
          <CategoryCard
            key={category.idSamuccaya}
            category={category}
            onSelect={setSelected}
          />
        ))}
      </div>

      {selected ? (
        <SamuccayaDetailModal
          category={selected}
          cittaIndex={guide.cittaIndex}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
