import { useMemo, useState } from "react";
import {
  getPakinnakaGuideData,
  toMyanmarDigits,
} from "../lib/content";
import PakinnakaDetailModal from "./PakinnakaDetailModal";

const guide = getPakinnakaGuideData();

function SummaryPill({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
        active
          ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
          : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:border-slate-500/60 hover:text-white"
      }`}
    >
      {label}
      <span className="rounded-full bg-slate-950/40 px-1.5 py-0.5 text-[10px]">
        {toMyanmarDigits(count)}
      </span>
    </button>
  );
}

function PakinnakaCard({ item, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group relative isolate flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="myanmar-text block text-sm font-semibold text-ink">
            {item.nameMy || item.paliMyanmar}
          </span>
          <span className="mt-0.5 block truncate text-[11px] tracking-wide text-slate-500">
            {item.paliRoman}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="mt-0.5 text-sm text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-gold-300"
        >
          →
        </span>
      </span>
      {item.associatedCittaCount > 0 ? (
        <span className="mt-2 inline-flex w-fit items-center rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-400">
          {toMyanmarDigits(item.associatedCittaCount)} စိတ်
        </span>
      ) : null}
    </button>
  );
}

export default function PakinnakaEnrichedPanel() {
  const [activeKey, setActiveKey] = useState("all");
  const [selected, setSelected] = useState(null);

  const visibleSections = useMemo(
    () =>
      activeKey === "all"
        ? guide.sections
        : guide.sections.filter(
            (section) =>
              section.id ===
              guide.summaryStats.find((stat) => stat.key === activeKey)
                ?.sectionId,
          ),
    [activeKey],
  );

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Pakiṇṇaka Enriched
            </p>
            <h3 className="myanmar-text mt-1 text-base font-bold text-ink">
              {guide.titleMy || "ပကိဏ်းပိုင်း"} · အနှစ်ချုပ်
            </h3>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {guide.titlePaliRoman || "Pakiṇṇaka Saṅgaha"} ·{" "}
              {guide.titleEn || "Compendium of the Miscellaneous"}
            </p>
          </div>
          <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] text-slate-400">
            {toMyanmarDigits(guide.items.length)} တရား
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <SummaryPill
            label="အားလုံး"
            count={guide.items.length}
            active={activeKey === "all"}
            onClick={() => setActiveKey("all")}
          />
          {guide.summaryStats.map((stat) => (
            <SummaryPill
              key={stat.key}
              label={stat.labelMy || stat.labelEn}
              count={stat.count}
              active={activeKey === stat.key}
              onClick={() =>
                setActiveKey((current) =>
                  current === stat.key ? "all" : stat.key,
                )
              }
            />
          ))}
        </div>
      </section>

      {visibleSections.map((section) => (
        <section
          key={section.id}
          className="rounded-2xl border border-slate-700/60 border-l-[3px] border-l-gold-500 bg-slate-800/40 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="myanmar-text text-base font-bold text-ink">
                {section.titleMy}
              </h3>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
                {section.subtitlePaliRoman || section.titleEn}
              </p>
              {section.descriptionMy ? (
                <p className="myanmar-text mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400">
                  {section.descriptionMy}
                </p>
              ) : null}
            </div>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
              {toMyanmarDigits(section.items.length)}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {section.items.map((item) => (
              <PakinnakaCard
                key={item.id}
                item={item}
                onSelect={(selectedItem) =>
                  setSelected({ item: selectedItem, section })
                }
              />
            ))}
          </div>
        </section>
      ))}

      {selected ? (
        <PakinnakaDetailModal
          item={selected.item}
          section={selected.section}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  );
}
