import { useMemo, useState } from "react";
import {
  getCetasikaGuideData,
  toMyanmarDigits,
} from "../lib/content";
import CetasikaDetailModal from "./CetasikaDetailModal";

const guide = getCetasikaGuideData();

const CATEGORY_ACCENTS = {
  all: {
    text: "text-gold-300",
    soft: "bg-gold-500/10",
    border: "border-gold-500/30",
    dot: "bg-gold-400",
  },
  annasamana: {
    text: "text-cetasika-soft",
    soft: "bg-cetasika/10",
    border: "border-cetasika/30",
    dot: "bg-cetasika",
  },
  akusala: {
    text: "text-rose-300",
    soft: "bg-rose-500/10",
    border: "border-rose-500/30",
    dot: "bg-rose-400",
  },
  sobhana: {
    text: "text-amber-300",
    soft: "bg-amber-400/10",
    border: "border-amber-400/30",
    dot: "bg-amber-300",
  },
};

const SUMMARY_PILLS = [
  { id: "all", label: "Total", value: guide.counts.total },
  {
    id: "annasamana",
    label: "Annasamanacetasika",
    value: guide.counts.annasamana,
  },
  {
    id: "akusala",
    label: "Akusalacetasika",
    value: guide.counts.akusala,
  },
  {
    id: "sobhana",
    label: "Sobhanacetasika",
    value: guide.counts.sobhana,
  },
];

function CetasikaCard({ cetasika, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(cetasika)}
      className="group relative isolate flex h-full flex-col overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/40 p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-20 rounded-full bg-gold-500/10 opacity-0 blur-2xl transition group-hover:opacity-100"
      />
      <span className="relative flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="myanmar-text block text-sm font-semibold text-ink">
            {cetasika.myanmar || cetasika.paliMyanmar}
          </span>
          <span className="mt-0.5 block truncate text-[11px] tracking-wide text-slate-500">
            {cetasika.paliRoman}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="mt-0.5 text-sm text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-gold-300"
        >
          →
        </span>
      </span>
    </button>
  );
}

function SubgroupSection({ subgroup, onSelect }) {
  return (
    <section className="rounded-xl border border-slate-700/60 border-l-[3px] border-l-gold-500/60 bg-slate-900/30 p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="myanmar-text text-sm font-semibold text-ink">
            {subgroup.mm}
          </h3>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
            {subgroup.pali} · {subgroup.en}
          </p>
        </div>
        <span className="rounded-full border border-slate-700/60 bg-slate-800/60 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
          {toMyanmarDigits(subgroup.items.length || subgroup.count || 0)}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
        {(subgroup.items ?? []).map((cetasika) => (
          <CetasikaCard
            key={cetasika.id}
            cetasika={cetasika}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

export default function CetasikaGuide({ onBack }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedCetasika, setSelectedCetasika] = useState(null);

  const visibleCategories = useMemo(
    () =>
      activeCategory === "all"
        ? guide.categories
        : guide.categories.filter(
            (category) => category.id === activeCategory,
          ),
    [activeCategory],
  );

  const activePillLabel =
    SUMMARY_PILLS.find((pill) => pill.id === activeCategory)?.label ??
    "အားလုံး";

  return (
    <div className="space-y-5">
      <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-6 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-cetasika/15 blur-[90px]"
        />

        <div className="relative">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 backdrop-blur-md transition hover:border-gold-500/40 hover:bg-slate-700/60 hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Dashboard
          </button>

          <div className="mt-5 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Citta &amp; Cetasika Guide
            </span>
            <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              စိတ္တနှင့် စေတသိတ လမ်းညွှန်
            </h1>
            <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              {guide.chapter?.pali ?? "Cetasikasaṅgahavibhāgo"} · Chapter{" "}
              {toMyanmarDigits(guide.chapter?.number ?? 2)}
            </p>
            <p className="myanmar-text mt-3 max-w-2xl text-sm leading-relaxed text-slate-300/90">
              စိတ်နှင့်အတူ ဖြစ်ပေါ်သော စေတသိက် ၅၂ ပါးကို အညသမာန်း၊
              အကုသိုလ်နှင့် သောဘဏ ဟူသော အဓိကအစု သုံးခုအလိုက်
              အစဉ်လိုက် လေ့လာနိုင်ပါသည်။
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="cetasika-summary-title"
        className="glass-card rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
              Overview
            </p>
            <h2
              id="cetasika-summary-title"
              className="myanmar-text mt-1 text-base font-bold text-ink"
            >
              အနှစ်ချုပ် ကိန်းဂဏန်းများ
            </h2>
          </div>
          <span className="text-[10px] text-slate-500">
            စေတသိက် {toMyanmarDigits(guide.counts.total)} ပါး
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {SUMMARY_PILLS.map((pill) => {
            const pillAccent =
              CATEGORY_ACCENTS[pill.id] ?? CATEGORY_ACCENTS.all;
            const isActive = activeCategory === pill.id;

            return (
              <button
                key={pill.id}
                type="button"
                onClick={() =>
                  setActiveCategory((current) =>
                    current === pill.id ? "all" : pill.id,
                  )
                }
                aria-pressed={isActive}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition duration-200 ${
                  isActive
                    ? `${pillAccent.border} ${pillAccent.soft} ${pillAccent.text}`
                    : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:border-slate-500/60 hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${pillAccent.dot}`}
                />
                {pill.label}
                <span className="rounded-full bg-slate-950/40 px-1.5 py-0.5 text-[10px]">
                  {toMyanmarDigits(pill.value)}
                </span>
              </button>
            );
          })}
        </div>

        <p className="myanmar-text mt-2 text-[11px] text-slate-500">
          {activeCategory === "all"
            ? "အစုအားလုံးကို ပြသထားသည်။ ကိန်းဂဏန်း pill ကိုနှိပ်ပြီး စစ်ထုတ်နိုင်ပါသည်။"
            : activePillLabel +
              " စေတသိက်အစုကို စစ်ထုတ်ပြထားသည်။ ထပ်မံနှိပ်လျှင် အစုအားလုံးသို့ ပြန်ရောက်မည်။"}
        </p>
      </section>

      <div className="space-y-4">
        {visibleCategories.map((category) => {
          const categoryAccent =
            CATEGORY_ACCENTS[category.id] ?? CATEGORY_ACCENTS.all;

          return (
            <section
              key={category.id}
              id={`cetasika-category-${category.id}`}
              className="rounded-2xl border border-slate-700/60 border-l-[3px] border-l-gold-500 bg-slate-800/40 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`size-2 rounded-full ${categoryAccent.dot}`}
                    />
                    <h2 className="myanmar-text text-lg font-bold text-ink">
                      {category.mm}
                    </h2>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${categoryAccent.border} ${categoryAccent.soft} ${categoryAccent.text}`}
                    >
                      {toMyanmarDigits(category.count)}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
                    {category.pali} · {category.en}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-3">
                {(category.subgroups ?? []).map((subgroup) => (
                  <SubgroupSection
                    key={subgroup.id}
                    subgroup={subgroup}
                    onSelect={setSelectedCetasika}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {selectedCetasika ? (
        <CetasikaDetailModal
          cetasika={selectedCetasika}
          onClose={() => setSelectedCetasika(null)}
        />
      ) : null}
    </div>
  );
}
