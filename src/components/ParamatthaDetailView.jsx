import { useMemo, useState } from "react";
import ModalShell from "./ModalShell";
import CittaEnrichedDetails from "./CittaEnrichedDetails";
import CetasikaDetailModal from "./CetasikaDetailModal";
import RupaDetailModal from "./RupaDetailModal";
import {
  getAllParicchedas,
  getCetasikaById,
  getCetasikaGuideData,
  getEnrichedCittaCounts,
  getEnrichedCittas89,
  getExamSummary,
  getParicchedaByNumber,
  getRupaGuideData,
} from "../lib/abhidhammaLoader";
import { toMyanmarDigits } from "../lib/content";
import { useCrossRef } from "../lib/crossRefContext";

const cittaCounts = getEnrichedCittaCounts();
const cittas89 = getEnrichedCittas89();
const cetasikaGuide = getCetasikaGuideData();
const rupaGuide = getRupaGuideData();
const examSummary = getExamSummary();

const chapterByNumber = new Map(
  getAllParicchedas().map((chapter) => [chapter.number, chapter]),
);

const SPHERE_LABELS = [
  { pali: "Kāmāvacara", mm: "ကာမာဝစရ", en: "Sense-Sphere" },
  { pali: "Rūpāvacara", mm: "ရူပါဝစရ", en: "Fine-Material Sphere" },
  { pali: "Arūpāvacara", mm: "အရူပါဝစရ", en: "Immaterial Sphere" },
  { pali: "Lokuttara", mm: "လောကုတ္တရာ", en: "Supramundane" },
];

const sphereGroups = SPHERE_LABELS.map((sphere) => {
  const items = cittas89.filter(
    (citta) => citta.sphere?.pali === sphere.pali,
  );
  return { ...sphere, count: items.length, items };
});

const allCittaSphere = {
  pali: "all",
  mm: "အားလုံး",
  en: "All",
  count: cittas89.length,
  items: cittas89,
};

const lokuttaraCittas = cittas89.filter(
  (citta) => citta.sphere?.pali === "Lokuttara",
);

const CATEGORY_ACCENTS = {
  annasamana: {
    text: "text-cetasika-soft",
    border: "border-cetasika/30",
    soft: "bg-cetasika/10",
  },
  akusala: {
    text: "text-rose-300",
    border: "border-rose-500/30",
    soft: "bg-rose-500/10",
  },
  sobhana: {
    text: "text-amber-300",
    border: "border-amber-400/30",
    soft: "bg-amber-400/10",
  },
};

const EXAM_ID_BY_PARAMATTHA = {
  citta: 1,
  cetasika: 2,
  rupa: 3,
  nibbana: 4,
};

const nibbanaSection =
  (getParicchedaByNumber(6)?.sections ?? []).find(
    (section) => section.id === "6.5_nibbana",
  ) ?? null;

function relatedChaptersFor(paramattha) {
  const numbers = new Set(paramattha.related ?? []);
  const examId = EXAM_ID_BY_PARAMATTHA[paramattha.id];
  if (examId != null) {
    const entry = (examSummary?.paramattha_four_overview ?? []).find(
      (item) => Number(item.id) === examId,
    );
    for (const number of entry?.covered_in_chapters ?? []) {
      numbers.add(Number(number));
    }
  }
  return [...numbers]
    .sort((a, b) => a - b)
    .map((number) => chapterByNumber.get(number))
    .filter(Boolean);
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
        {eyebrow}
      </span>
      <h2 className="myanmar-text mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {title}
      </h2>
      {description ? (
        <p className="myanmar-text mt-1 max-w-3xl text-xs leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}

function StatCard({ label, value, sub, accent = "text-gold-300" }) {
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/35 p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p
        className={`myanmar-text mt-1 text-2xl font-extrabold tracking-tight ${accent}`}
      >
        {value}
      </p>
      {sub ? (
        <p className="myanmar-text mt-0.5 text-[10px] text-slate-500">
          {sub}
        </p>
      ) : null}
    </div>
  );
}

function CittaSection() {
  const [sphereId, setSphereId] = useState("all");
  const [selectedCitta, setSelectedCitta] = useState(null);

  const activeSphere =
    sphereId === "all"
      ? allCittaSphere
      : sphereGroups.find((sphere) => sphere.pali === sphereId) ??
        allCittaSphere;

  return (
    <section className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      <SectionHeading
        eyebrow="Citta · Enriched Data"
        title="စိတ် ၈၉ / ၁၂၁ ပါး"
        description="ဘုံအလိုက် စိတ်အုပ်စုများကို ရွေးချယ်ပြီး စိတ်တစ်ပါးချင်းစီ၏ ဖွင့်ဆိုချက်၊ စေတသိက်များ၊ အာရုံနှင့် ဘုံများကို ကြည့်ရှုနိုင်သည်။"
      />

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="အကျဉ်း"
          value={toMyanmarDigits(cittaCounts.cittas_89_total ?? cittas89.length)}
          sub="စိတ် ၈၉ ပါး"
        />
        <StatCard
          label="အကျယ်"
          value={toMyanmarDigits(cittaCounts.cittas_121_total ?? 121)}
          sub="ဈာန်အလိုက် တိုးချဲ့ထားသည်"
          accent="text-cetasika-soft"
        />
        <StatCard
          label="လောကုတ္တရာ"
          value={toMyanmarDigits(cittaCounts.lokuttara_brief_count ?? 8)}
          sub="မဂ် ၄ + ဖိုလ် ၄"
          accent="text-nibbana-soft"
        />
        <StatCard
          label="ဈာန်အလိုက်"
          value={toMyanmarDigits(
            cittaCounts.lokuttara_expanded_5_jhana_count ?? 40,
          )}
          sub="၁၂၁ အကျယ်၌ လောကုတ္တရာ"
          accent="text-rupa-soft"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {[allCittaSphere, ...sphereGroups].map((sphere) => {
          const active = sphereId === sphere.pali;
          return (
            <button
              key={sphere.pali}
              type="button"
              onClick={() => setSphereId(sphere.pali)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:border-slate-500/60 hover:text-white"
              }`}
            >
              <span className="myanmar-text">{sphere.mm}</span>
              <span className="text-[10px] font-medium opacity-75">
                {toMyanmarDigits(sphere.count)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {activeSphere.items.map((citta) => (
          <button
            key={citta.id89}
            type="button"
            onClick={() => setSelectedCitta(citta)}
            className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/35 p-3 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 text-[10px] font-semibold text-gold-300">
                #{toMyanmarDigits(citta.id89)}
              </span>
              <span className="myanmar-text truncate text-[10px] text-slate-500">
                {citta.jati?.mm || citta.group?.en || ""}
              </span>
            </span>
            <span className="myanmar-text mt-1.5 line-clamp-2 block text-sm font-semibold text-slate-200 group-hover:text-ink">
              {citta.myanmar}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-slate-500">
              {citta.paliRoman}
            </span>
          </button>
        ))}
      </div>

      {selectedCitta ? (
        <ModalShell
          eyebrow="Citta · Enriched"
          title={selectedCitta.myanmar || selectedCitta.paliRoman}
          onClose={() => setSelectedCitta(null)}
          maxWidth="max-w-3xl"
        >
          <CittaEnrichedDetails enriched={selectedCitta} />
        </ModalShell>
      ) : null}
    </section>
  );
}

function CetasikaSection() {
  const [selectedId, setSelectedId] = useState(null);
  const selectedCetasika =
    selectedId != null ? getCetasikaById(selectedId) : null;

  return (
    <section className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      <SectionHeading
        eyebrow="Cetasika · Enriched Data"
        title="စေတသိက် ၅၂ ပါး"
        description="အညသမာန်း၊ အကုသိုလ်၊ သောဘဏ စေတသိက်များကို အစုအဖွဲ့အလိုက် ကြည့်ရှုပြီး စေတသိက်တစ်ပါးချင်းစီ၏ အသေးစိတ်ကို ဖွင့်ကြည့်နိုင်သည်။"
      />

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="စုစုပေါင်း"
          value={toMyanmarDigits(cetasikaGuide.counts.total)}
          sub="စေတသိက် ၅၂ ပါး"
        />
        <StatCard
          label="အညသမာန်း"
          value={toMyanmarDigits(cetasikaGuide.counts.annasamana)}
          sub="အားလုံးနှင့် ယှဉ်သော / ပကိဏ်း"
          accent="text-cetasika-soft"
        />
        <StatCard
          label="အကုသိုလ်"
          value={toMyanmarDigits(cetasikaGuide.counts.akusala)}
          sub="မောဟစသော အကုသိုလ်စိတ်နှင့်သာ"
          accent="text-rose-300"
        />
        <StatCard
          label="သောဘဏ"
          value={toMyanmarDigits(cetasikaGuide.counts.sobhana)}
          sub="သောဘဏစိတ်နှင့်သာ"
          accent="text-amber-300"
        />
      </div>

      <div className="mt-4 space-y-3">
        {cetasikaGuide.categories.map((category) => {
          const accent =
            CATEGORY_ACCENTS[category.id] ?? CATEGORY_ACCENTS.annasamana;
          return (
            <div
              key={category.id}
              className={`rounded-2xl border ${accent.border} ${accent.soft} p-4`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className={`myanmar-text text-base font-bold ${accent.text}`}>
                    {category.mm}
                  </h3>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
                    {category.pali} · {category.en}
                  </p>
                </div>
                <span className="rounded-full border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                  {toMyanmarDigits(category.items.length || category.count)}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {category.subgroups.map((subgroup) => (
                  <div
                    key={subgroup.id}
                    className="rounded-xl border border-slate-700/50 border-l-[3px] border-l-gold-500/60 bg-slate-900/30 p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="myanmar-text text-sm font-semibold text-ink">
                          {subgroup.mm}
                        </h4>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          {subgroup.pali} · {subgroup.en}
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {toMyanmarDigits(subgroup.items.length || subgroup.count)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {subgroup.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className="rounded-lg border border-slate-700/60 bg-slate-800/40 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/80"
                        >
                          <span className="myanmar-text block text-xs font-medium text-slate-200">
                            {item.myanmar}
                          </span>
                          <span className="mt-0.5 block text-[10px] text-gold-300/75">
                            {item.paliRoman}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedCetasika ? (
        <CetasikaDetailModal
          cetasika={selectedCetasika}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </section>
  );
}

function RupaSection() {
  const [selectedRupa, setSelectedRupa] = useState(null);
  const overview = rupaGuide.overview;

  return (
    <section className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      <SectionHeading
        eyebrow="Rūpa · Enriched Data"
        title="ရုပ် ၂၈ ပါး"
        description="မဟာဘုတ်ရုပ် ၄ ပါးနှင့် ဥပါဒါရုပ် ၂၄ ပါးတို့၏ ဖွင့်ဆိုချက်၊ ဖြစ်ပေါ်ရာ အကြောင်းတရားများနှင့် နိပ္ဖန္န/အနိပ္ဖန္န အခြေအနေများကို လေ့လာနိုင်သည်။"
      />

      {overview.definition?.mm || overview.definition?.en ? (
        <div className="mt-4 rounded-2xl border border-rupa/25 bg-rupa/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rupa-soft">
            {overview.termPali} · {overview.termEn}
          </p>
          {overview.definition.mm ? (
            <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-200">
              {overview.definition.mm}
            </p>
          ) : null}
          {overview.definition.en ? (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {overview.definition.en}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="ရုပ်စုစုပေါင်း"
          value={toMyanmarDigits(overview.totalTypes || rupaGuide.types.length)}
          sub="မဟာဘုတ် + ဥပါဒါရုပ်"
          accent="text-rupa-soft"
        />
        <StatCard
          label="မဟာဘုတ်"
          value={toMyanmarDigits(overview.primaryGroups?.mahabhuta ?? 4)}
          sub="ပထဝီ၊ အာပေါ၊ တေဇော၊ ဝါယော"
        />
        <StatCard
          label="ဥပါဒါရုပ်"
          value={toMyanmarDigits(overview.primaryGroups?.upadaya_rupa ?? 24)}
          sub="မဟာဘုတ်ကို အမှီပြုသော ရုပ်"
          accent="text-cetasika-soft"
        />
        <StatCard
          label="ဖြစ်ပေါ်ရာ"
          value={toMyanmarDigits(rupaGuide.origins.length)}
          sub="ကံ၊ စိတ်၊ ဥတု၊ အာဟာရ"
          accent="text-nibbana-soft"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {rupaGuide.origins.map((origin) => (
          <div
            key={origin.id}
            className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3"
          >
            <p className="myanmar-text text-xs font-semibold text-slate-200">
              {origin.nameMm}
            </p>
            <p className="mt-0.5 text-[10px] text-cetasika-soft/90">
              {origin.paliRoman}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {origin.nameEn}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rupaGuide.types.map((rupa) => (
          <button
            key={rupa.id}
            type="button"
            onClick={() => setSelectedRupa(rupa)}
            className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/35 p-3 text-left transition hover:border-rupa/40 hover:bg-slate-800/60"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-rupa/25 bg-rupa/10 px-2 py-0.5 text-[10px] font-semibold text-rupa-soft">
                ရုပ် #{toMyanmarDigits(rupa.number)}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[9px] ${
                  rupa.isNippanna
                    ? "border-cetasika/30 bg-cetasika/10 text-cetasika-soft"
                    : "border-slate-700/60 bg-slate-900/50 text-slate-500"
                }`}
              >
                {rupa.isNippanna ? "နိပ္ဖန္န" : "အနိပ္ဖန္န"}
              </span>
            </span>
            <span className="myanmar-text mt-1.5 block text-sm font-semibold text-slate-200 group-hover:text-ink">
              {rupa.nameMm}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-slate-500">
              {rupa.paliRoman} · {rupa.nameEn}
            </span>
            {rupa.definition?.mm ? (
              <span className="myanmar-text mt-1.5 line-clamp-2 block text-[10px] leading-relaxed text-slate-500">
                {rupa.definition.mm}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {selectedRupa ? (
        <RupaDetailModal
          rupa={selectedRupa}
          origins={rupaGuide.origins}
          onClose={() => setSelectedRupa(null)}
        />
      ) : null}
    </section>
  );
}

function NibbanaSection({ paramattha }) {
  const [selectedCitta, setSelectedCitta] = useState(null);

  return (
    <section className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      <SectionHeading
        eyebrow="Nibbāna · Pāli & Enriched Data"
        title="နိဗ္ဗာန်"
        description={paramattha.description}
      />

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="ပရမတ္ထ"
          value={toMyanmarDigits(1)}
          sub="အသင်္ခါတ ပရမတ္ထတရား"
          accent="text-nibbana-soft"
        />
        <StatCard
          label="လောကုတ္တရာစိတ်"
          value={toMyanmarDigits(cittaCounts.lokuttara_brief_count ?? 8)}
          sub="မဂ် ၄ + ဖိုလ် ၄ (အကျဉ်း)"
          accent="text-gold-300"
        />
        <StatCard
          label="၁၂၁ အကျယ်"
          value={toMyanmarDigits(
            cittaCounts.lokuttara_expanded_5_jhana_count ?? 40,
          )}
          sub="ဈာန်အလိုက် လောကုတ္တရာစိတ်"
          accent="text-cetasika-soft"
        />
        <StatCard
          label="ဆက်စပ် ပရိစ္ဆေဒ"
          value={toMyanmarDigits(6)}
          sub="ရူပပရိစ္ဆေဒ — နိဗ္ဗာနသင်္ဂဟ"
          accent="text-rupa-soft"
        />
      </div>

      {nibbanaSection ? (
        <div className="mt-4 rounded-2xl border border-nibbana/25 bg-nibbana/5 p-4">
          <p className="myanmar-text text-xs font-semibold text-nibbana-soft">
            {nibbanaSection.titlePali || "နိဗ္ဗာန်သင်္ဂဟ"}
          </p>
          {nibbanaSection.paliMyanmar ? (
            <p className="myanmar-text mt-2 whitespace-pre-line text-sm leading-[1.9] text-slate-200">
              {nibbanaSection.paliMyanmar}
            </p>
          ) : null}
          {nibbanaSection.paliRoman ? (
            <p className="mt-3 border-t border-slate-700/50 pt-3 whitespace-pre-line text-xs leading-relaxed text-slate-500">
              {nibbanaSection.paliRoman}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="myanmar-text text-sm font-bold text-ink">
            နိဗ္ဗာန်ကို အာရုံပြုသော လောကုတ္တရာစိတ်များ
          </h3>
          <span className="text-[10px] text-slate-500">
            {toMyanmarDigits(lokuttaraCittas.length)} ပါး
          </span>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {lokuttaraCittas.map((citta) => (
            <button
              key={citta.id89}
              type="button"
              onClick={() => setSelectedCitta(citta)}
              className="group flex h-full flex-col rounded-xl border border-slate-700/50 bg-slate-900/35 p-3 text-left transition hover:border-nibbana/40 hover:bg-slate-800/60"
            >
              <span className="rounded-full border border-nibbana/25 bg-nibbana/10 px-2 py-0.5 text-[10px] font-semibold text-nibbana-soft">
                #{toMyanmarDigits(citta.id89)}
              </span>
              <span className="myanmar-text mt-1.5 block text-sm font-semibold text-slate-200 group-hover:text-ink">
                {citta.myanmar}
              </span>
              <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                {citta.paliRoman}
              </span>
            </button>
          ))}
        </div>
      </div>

      {selectedCitta ? (
        <ModalShell
          eyebrow="Lokuttara Citta · Enriched"
          title={selectedCitta.myanmar || selectedCitta.paliRoman}
          onClose={() => setSelectedCitta(null)}
          maxWidth="max-w-3xl"
        >
          <CittaEnrichedDetails enriched={selectedCitta} />
        </ModalShell>
      ) : null}
    </section>
  );
}

export default function ParamatthaDetailView({
  paramattha,
  onBack,
  onOpenChapter,
  onOpenConceptMap,
  onOpenGuide,
}) {
  const crossRef = useCrossRef();
  const relatedChapters = useMemo(
    () => (paramattha ? relatedChaptersFor(paramattha) : []),
    [paramattha],
  );

  if (!paramattha) return null;

  return (
    <div className="space-y-5">
      <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-6 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -right-20 -top-24 size-72 rounded-full blur-[90px] ${paramattha.soft}`}
        />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-gold-500/40 hover:bg-slate-700/60 hover:text-white"
            >
              <span aria-hidden="true">←</span>
              Dashboard
            </button>
            <button
              type="button"
              onClick={onOpenConceptMap}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-gold-500/40 hover:text-white"
            >
              <span aria-hidden="true">◎</span>
              Concept Map ကြည့်ရန်
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-start gap-4">
            <span
              aria-hidden="true"
              className={`grid size-16 shrink-0 place-items-center rounded-2xl border text-2xl font-bold ${paramattha.chip}`}
            >
              {paramattha.glyph}
            </span>
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
                {paramattha.eyebrow} · Paramatthā 4
              </span>
              <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {paramattha.title}{" "}
                <span className="text-xl font-semibold text-muted sm:text-2xl">
                  ({paramattha.pali})
                </span>
              </h1>
              <p className="myanmar-text mt-2 text-sm text-muted">
                {paramattha.short}
              </p>
              <p className={`mt-3 text-3xl font-extrabold tracking-tight ${paramattha.text}`}>
                {paramattha.count}
              </p>
            </div>
          </div>

          <p className="myanmar-text mt-4 max-w-3xl text-sm leading-relaxed text-slate-300/90">
            {paramattha.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {paramattha.id === "citta" ? (
              <button
                type="button"
                onClick={() => crossRef.openCitta(1)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
              >
                ⚙ Citta Analyzer ဖွင့်ရန်
              </button>
            ) : null}
            {paramattha.id === "cetasika" && onOpenGuide ? (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
              >
                ✦ Citta &amp; Cetasika Guide ဖွင့်ရန်
              </button>
            ) : null}
            {paramattha.related?.[0] != null ? (
              <button
                type="button"
                onClick={() => onOpenChapter?.(paramattha.related[0])}
                className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-gold-500/40 hover:text-white"
              >
                ပရိစ္ဆေဒ {toMyanmarDigits(paramattha.related[0])} ဖတ်ရန် →
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="paramattha-chapters-title"
        className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6"
      >
        <SectionHeading
          eyebrow="Related Chapters"
          title="ဆက်စပ် ပရိစ္ဆေဒများ"
          description="ဤပရမတ္ထတရားနှင့် သက်ဆိုင်သော ပရိစ္ဆေဒများနှင့် သင်ခန်းစာများကို ဆက်လက်လေ့လာနိုင်သည်။"
        />
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {relatedChapters.map((chapter) => (
            <button
              key={chapter.number}
              type="button"
              onClick={() => onOpenChapter?.(chapter.number)}
              className="group flex h-full items-start gap-3 rounded-2xl border border-slate-700/50 bg-slate-900/35 p-4 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-sm font-bold text-gold-300">
                {toMyanmarDigits(chapter.number)}
              </span>
              <span className="min-w-0">
                <span className="myanmar-text block text-sm font-semibold text-slate-200 group-hover:text-ink">
                  {chapter.nameMyanmar}
                </span>
                {chapter.titlePaliRoman ? (
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                    {chapter.titlePaliRoman}
                  </span>
                ) : null}
                {chapter.keyTopics ? (
                  <span className="myanmar-text mt-1 line-clamp-2 block text-[10px] leading-relaxed text-slate-500">
                    {chapter.keyTopics}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </section>

      {paramattha.id === "citta" ? <CittaSection /> : null}
      {paramattha.id === "cetasika" ? <CetasikaSection /> : null}
      {paramattha.id === "rupa" ? <RupaSection /> : null}
      {paramattha.id === "nibbana" ? (
        <NibbanaSection paramattha={paramattha} />
      ) : null}
    </div>
  );
}
