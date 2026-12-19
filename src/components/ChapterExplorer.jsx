import { useEffect, useState } from "react";
import { ArrowRightIcon, CloseIcon } from "./Icons";
import CittaEnrichedDetails from "./CittaEnrichedDetails";
import PakinnakaEnrichedPanel from "./PakinnakaEnrichedPanel";
import VithiEnrichedPanel from "./VithiEnrichedPanel";
import VithimuttaEnrichedPanel from "./VithimuttaEnrichedPanel";
import RupaEnrichedPanel from "./RupaEnrichedPanel";
import SamuccayaEnrichedPanel from "./SamuccayaEnrichedPanel";
import PaccayaEnrichedPanel from "./PaccayaEnrichedPanel";
import KammatthanaEnrichedPanel from "./KammatthanaEnrichedPanel";
import { getEnrichedCitta, getParicchedaByNumber } from "../lib/abhidhammaLoader";
import { toMyanmarDigits } from "../lib/content";
import {
  BOOKMARK_KEY,
  markSectionsRead,
  notifyProgressChange,
  readBookmarkedSections,
  readReadSections,
  sectionProgressKey,
  toggleSectionBookmark,
  toggleSectionRead,
} from "../lib/progress";

const FONT_MIN = 14;
const FONT_MAX = 24;
const FONT_STEP = 2;

const LABEL_KEYS = new Set([
  "pali_roman",
  "pali_myanmar",
  "myanmar",
  "myanmar_name",
  "group_pali_roman",
  "group_pali_myanmar",
  "group_myanmar",
  "vara_name",
]);

const SKIP_KEYS = new Set([
  "id",
  "category_id",
  "subcategory_id",
  "group_id",
  "pali_name",
  "myanmar_name",
  "group_pali",
  "group_myanmar",
  "group_pali_roman",
  "group_pali_myanmar",
  "pali_roman",
  "pali_myanmar",
  "myanmar",
  "vara_name",
  "category_pali_cunniya",
  "pali_cunniya_reference",
]);

const SKIP_KEY_PATTERN = /(reference|cunniya)/i;

function readBookmarks() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(BOOKMARK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => Number(entry))
      .filter((entry) => Number.isFinite(entry));
  } catch {
    return [];
  }
}

function writeBookmarks(numbers) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(numbers));
    notifyProgressChange();
    return true;
  } catch {
    return false;
  }
}

function humanizeKey(key) {
  return key
    .replace(/^\d+[_.]?/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function itemLabels(item) {
  return {
    translation: item.myanmar || item.myanmar_name || item.vara_name || "",
    paliMyanmar: item.pali_myanmar || item.group_pali_myanmar || "",
    paliRoman: item.pali_roman || item.group_pali_roman || "",
  };
}

function isLeafRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const hasLabel = [...LABEL_KEYS].some(
    (key) => typeof value[key] === "string" && value[key].trim(),
  );
  if (!hasLabel) return false;
  return !Object.values(value).some((entry) => Array.isArray(entry));
}

function isLeafArray(value) {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((entry) => isLeafRecord(entry))
  );
}

function isCategoryRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return ["pali_name", "myanmar_name", "group_myanmar", "group_pali_myanmar"].some(
    (key) => typeof value[key] === "string" && value[key].trim(),
  );
}

function formatMetric(value) {
  return typeof value === "number" ? toMyanmarDigits(value) : value;
}

function MetricChips({ entries }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400"
        >
          <span className="text-slate-500">{humanizeKey(key)}</span>
          <span className="font-semibold text-slate-300">
            {formatMetric(value)}
          </span>
        </span>
      ))}
    </div>
  );
}

function collectNumericMetrics(value, output = []) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return output;
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "number") {
      output.push([key, entry]);
    } else if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      collectNumericMetrics(entry, output);
    }
  }
  return output;
}

function SummaryStats({ counts }) {
  const metrics = collectNumericMetrics(counts);
  if (!metrics.length) return null;

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
        အနှစ်ချုပ် ကိန်းဂဏန်းများ
      </p>
      <div className="mt-2">
        <MetricChips entries={metrics} />
      </div>
    </div>
  );
}

function SubHeading({ children }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
      {children}
    </p>
  );
}

function TextChips({ label, items }) {
  return (
    <div>
      <SubHeading>{label}</SubHeading>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map((text, index) => (
          <span
            key={text + "-" + index}
            className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2 py-0.5 text-[10px] text-slate-400"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

function ItemButton({ item, onSelect }) {
  const { translation, paliRoman } = itemLabels(item);
  const primary =
    translation || item.pali_myanmar || item.group_pali_myanmar || paliRoman;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group flex w-full items-start justify-between gap-2 rounded-lg border border-slate-700/50 bg-slate-900/40 px-3 py-2 text-left transition duration-200 hover:border-gold-500/40 hover:bg-slate-800/70"
    >
      <span className="min-w-0">
        <span className="myanmar-text block text-xs font-medium text-slate-200 transition group-hover:text-ink">
          {primary}
        </span>
        {paliRoman && paliRoman !== primary ? (
          <span className="mt-0.5 block truncate text-[10px] tracking-wide text-slate-500">
            {paliRoman}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[10px] text-slate-600 transition group-hover:text-gold-300"
      >
        →
      </span>
    </button>
  );
}

function ItemGrid({ items, onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => (
        <ItemButton
          key={(item.id ?? "item") + "-" + index}
          item={item}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function CategoryBlock({ node, fallbackLabel, depth = 0, onSelect, mode }) {
  const title =
    node.myanmar_name ||
    node.group_myanmar ||
    node.group_pali_myanmar ||
    node.pali_name ||
    fallbackLabel ||
    "အမျိုးအစား";
  const pali =
    node.pali_name ||
    node.group_pali_roman ||
    node.group_pali ||
    node.pali_roman ||
    "";

  return (
    <section
      className={
        depth === 0
          ? "relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4"
          : "relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/30 p-3.5"
      }
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-gold-500/70 via-gold-500/20 to-transparent"
      />
      <header className="pl-1">
        <h3 className="myanmar-text text-sm font-semibold text-ink">{title}</h3>
        {pali && pali !== title ? (
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">
            {pali}
          </p>
        ) : null}
      </header>
      <div className="mt-3 pl-1">
        <NodeChildren
          node={node}
          depth={depth + 1}
          onSelect={onSelect}
          mode={mode}
        />
      </div>
    </section>
  );
}

function NodeChildren({ node, depth = 0, onSelect, mode }) {
  if (!node || typeof node !== "object") return null;

  const entries = Object.entries(node).filter(([key, value]) => {
    if (SKIP_KEYS.has(key) || SKIP_KEY_PATTERN.test(key)) return false;
    if (mode === "brief" && key === "detailed_40_by_jhana") return false;
    if (mode === "detailed" && key === "brief_8") return false;
    if (value === null || value === undefined) return false;
    if (Array.isArray(value) && value.length === 0) return false;
    if (
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === 0
    ) {
      return false;
    }
    if (typeof value === "string" && value.trim().length > 90) return false;
    return true;
  });

  const metrics = entries.filter(
    ([, value]) =>
      typeof value === "number" ||
      (typeof value === "string" && value.trim().length > 0),
  );
  const complex = entries.filter(
    ([, value]) => value && typeof value === "object",
  );

  if (!metrics.length && !complex.length) return null;

  return (
    <div className="space-y-3">
      {metrics.length ? <MetricChips entries={metrics} /> : null}

      {complex.map(([key, value]) => {
        if (Array.isArray(value)) {
          if (isLeafArray(value)) {
            return (
              <div key={key}>
                {key !== "items" ? (
                  <div className="mb-1.5">
                    <SubHeading>{humanizeKey(key)}</SubHeading>
                  </div>
                ) : null}
                <ItemGrid items={value} onSelect={onSelect} />
              </div>
            );
          }

          if (value.every((entry) => typeof entry === "string")) {
            return (
              <TextChips
                key={key}
                label={humanizeKey(key)}
                items={value}
              />
            );
          }

          return (
            <div key={key} className="space-y-2">
              <SubHeading>{humanizeKey(key)}</SubHeading>
              {value.map((entry, index) => {
                const entryKey = key + "-" + index;
                if (isLeafRecord(entry)) {
                  return (
                    <ItemButton
                      key={entryKey}
                      item={entry}
                      onSelect={onSelect}
                    />
                  );
                }
                if (isCategoryRecord(entry)) {
                  return (
                    <CategoryBlock
                      key={entryKey}
                      node={entry}
                      depth={depth}
                      onSelect={onSelect}
                      mode={mode}
                    />
                  );
                }
                return (
                  <div key={entryKey}>
                    <NodeChildren
                      node={entry}
                      depth={depth}
                      onSelect={onSelect}
                      mode={mode}
                    />
                  </div>
                );
              })}
            </div>
          );
        }

        if (isLeafRecord(value)) {
          return (
            <ItemGrid key={key} items={[value]} onSelect={onSelect} />
          );
        }

        if (isCategoryRecord(value)) {
          return (
            <CategoryBlock
              key={key}
              node={value}
              fallbackLabel={humanizeKey(key)}
              depth={depth}
              onSelect={onSelect}
              mode={mode}
            />
          );
        }

        const primitiveValues = Object.values(value);
        if (
          primitiveValues.length > 0 &&
          primitiveValues.every(
            (entry) =>
              typeof entry === "number" ||
              (typeof entry === "string" && entry.length <= 90),
          )
        ) {
          return (
            <div key={key}>
              <SubHeading>{humanizeKey(key)}</SubHeading>
              <div className="mt-1.5">
                <MetricChips entries={Object.entries(value)} />
              </div>
            </div>
          );
        }

        return (
          <div key={key}>
            <SubHeading>{humanizeKey(key)}</SubHeading>
            <div className="mt-1.5">
              <NodeChildren
                node={value}
                depth={depth}
                onSelect={onSelect}
                mode={mode}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ItemDetail({ item, enriched, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const { translation, paliMyanmar, paliRoman } = itemLabels(item);
  const extras = Object.entries(item).filter(([key, value]) => {
    if (LABEL_KEYS.has(key) || key === "id") return false;
    if (typeof value === "number") return true;
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      value.length <= 90 &&
      !SKIP_KEY_PATTERN.test(key)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center px-4 pb-4 sm:items-center sm:pb-0">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-detail-title"
        className="animate-modal-in relative max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700/70 bg-panel/95 p-5 shadow-[0_40px_120px_-40px_rgba(2,6,23,1)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
              ရွေးချယ်ထားသော အချက်
            </span>
            <h3
              id="item-detail-title"
              className="myanmar-text mt-1.5 text-lg font-bold text-ink"
            >
              {translation || paliMyanmar || paliRoman}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်ရန်"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-700/70 bg-slate-800/60 text-slate-400 transition hover:border-gold-500/40 hover:text-white"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <dl className="mt-4 space-y-3">
          {paliMyanmar ? (
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                ပါဠိ (မြန်မာစာ)
              </dt>
              <dd className="myanmar-text mt-1 text-sm text-slate-200">
                {paliMyanmar}
              </dd>
            </div>
          ) : null}
          {paliRoman ? (
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Pali (Roman)
              </dt>
              <dd className="mt-1 text-sm text-slate-300">{paliRoman}</dd>
            </div>
          ) : null}
          {translation ? (
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                မြန်မာအဓိပ္ပာယ်
              </dt>
              <dd className="myanmar-text mt-1 text-sm text-slate-300">
                {translation}
              </dd>
            </div>
          ) : null}
        </dl>

        {enriched ? (
          <div className="mt-4">
            <CittaEnrichedDetails enriched={enriched} compact />
          </div>
        ) : null}

        {extras.length ? (
          <div className="mt-4 border-t border-slate-700/60 pt-3">
            <MetricChips entries={extras} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function BriefDetailedToggle({ summaryCounts, mode, onChange }) {
  const brief = summaryCounts?.brief_total ?? 89;
  const detailed = summaryCounts?.detailed_total ?? 121;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/60 bg-slate-900/30 px-4 py-3">
      <p className="myanmar-text text-xs text-muted">
        စိတ်အရေအတွက် အကျဉ်း/အကျယ် ပြသပုံကို ရွေးချယ်ပါ။
      </p>
      <div
        role="group"
        aria-label="အကျဉ်း သို့မဟုတ် အကျယ် ရွေးချယ်ရန်"
        className="inline-flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-800/60 p-1"
      >
        <button
          type="button"
          onClick={() => onChange("brief")}
          aria-pressed={mode === "brief"}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            mode === "brief"
              ? "bg-gold-500/20 text-gold-300"
              : "text-slate-400 hover:text-white"
          }`}
        >
          အကျဉ်း {toMyanmarDigits(brief)}
        </button>
        <button
          type="button"
          onClick={() => onChange("detailed")}
          aria-pressed={mode === "detailed"}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            mode === "detailed"
              ? "bg-gold-500/20 text-gold-300"
              : "text-slate-400 hover:text-white"
          }`}
        >
          အကျယ် {toMyanmarDigits(detailed)}
        </button>
      </div>
    </div>
  );
}

function VisualBreakdown({ chapter, mode, onModeChange, onSelect }) {
  const structured = chapter.structured;

  if (!structured) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700/60 px-4 py-8 text-center text-sm text-slate-500">
        ဤပရိစ္ဆေဒအတွက် သရုပ်ခွဲဒေတာ မရှိပါ။
      </div>
    );
  }

  if (chapter.number === 7) {
    const sections = chapter.sections.filter((section) =>
      Array.isArray(section.raw?.categories),
    );

    return (
      <div className="space-y-6">
        {sections.map((section) => (
          <section key={section.id}>
            <div className="mb-3">
              <h3 className="myanmar-text text-sm font-semibold text-ink">
                {section.titleMyanmar || section.titlePali}
              </h3>
              {section.titleMyanmar && section.titlePali ? (
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  {section.titlePali}
                </p>
              ) : null}
            </div>
            <div className="space-y-3">
              {section.raw.categories.map((category, index) => (
                <CategoryBlock
                  key={section.id + "-" + index}
                  node={category}
                  depth={0}
                  onSelect={onSelect}
                  mode={mode}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  const categories = Array.isArray(structured.categories)
    ? structured.categories
    : null;

  return (
    <div className="space-y-4">
      {chapter.number === 1 ? (
        <BriefDetailedToggle
          summaryCounts={chapter.summaryCounts}
          mode={mode}
          onChange={onModeChange}
        />
      ) : null}

      {structured.summary_counts && chapter.number !== 1 ? (
        <SummaryStats counts={structured.summary_counts} />
      ) : null}

      {categories ? (
        <div className="space-y-3">
          {categories.map((category, index) => (
            <CategoryBlock
              key={category.category_id ?? "category-" + index}
              node={category}
              depth={0}
              onSelect={onSelect}
              mode={mode}
            />
          ))}
        </div>
      ) : (
        <NodeChildren
          node={structured}
          depth={0}
          onSelect={onSelect}
          mode={mode}
        />
      )}
    </div>
  );
}

function PaliReader({
  chapter,
  fontSize,
  romanVisible,
  bookmarked,
  onFontChange,
  onToggleRoman,
  onToggleBookmark,
}) {
  const hasPali = chapter.sections.some(
    (section) => section.paliMyanmar || section.paliRoman,
  );
  const hasRoman = chapter.sections.some((section) => section.paliRoman);
  const [sectionBookmarks, setSectionBookmarks] = useState(() =>
    readBookmarkedSections(),
  );
  const [readSections, setReadSections] = useState(() =>
    readReadSections(),
  );

  const sectionEntries = chapter.sections.map((section) => {
    const bookmarkId = section.id || section.titlePali;
    return {
      bookmarkId,
      key: sectionProgressKey(chapter.number, section),
    };
  });
  const readCount = sectionEntries.filter((entry) =>
    readSections.includes(entry.key),
  ).length;
  const allRead =
    sectionEntries.length > 0 && readCount === sectionEntries.length;
  const readPercent = sectionEntries.length
    ? Math.round((readCount / sectionEntries.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/60 bg-slate-900/30 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleRoman}
            aria-pressed={romanVisible}
            disabled={!hasRoman}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              romanVisible
                ? "border-cetasika/40 bg-cetasika/10 text-cetasika-soft"
                : "border-slate-700/70 bg-slate-800/60 text-slate-400 hover:text-white"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${romanVisible ? "bg-cetasika" : "bg-slate-600"}`}
            />
            Roman Pali
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-pressed={bookmarked}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              bookmarked
                ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                : "border-slate-700/70 bg-slate-800/60 text-slate-400 hover:border-gold-500/40 hover:text-white"
            }`}
          >
            <span aria-hidden="true">{bookmarked ? "★" : "☆"}</span>
            Bookmark
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            ဖောင့်အရွယ်
          </span>
          <button
            type="button"
            onClick={() => onFontChange(-FONT_STEP)}
            disabled={fontSize <= FONT_MIN}
            aria-label="ဖောင့်အရွယ် လျှော့ရန်"
            className="grid size-8 place-items-center rounded-lg border border-slate-700/70 bg-slate-800/60 text-xs font-bold text-slate-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            A-
          </button>
          <span className="w-9 text-center text-[11px] font-medium text-slate-400">
            {fontSize}
          </span>
          <button
            type="button"
            onClick={() => onFontChange(FONT_STEP)}
            disabled={fontSize >= FONT_MAX}
            aria-label="ဖောင့်အရွယ် တိုးရန်"
            className="grid size-8 place-items-center rounded-lg border border-slate-700/70 bg-slate-800/60 text-xs font-bold text-slate-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            A+
          </button>
        </div>
      </div>

      {chapter.sections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700/60 px-4 py-8 text-center text-sm text-slate-500">
          ဤပရိစ္ဆေဒအတွက် ပါဠိတော် အပိုင်းများ မရှိပါ။
        </div>
      ) : null}

      {!hasPali && !chapter.sections.some((section) => section.summary) ? (
        <p className="rounded-xl border border-slate-700/60 bg-slate-900/30 px-4 py-2.5 text-xs text-slate-500">
          ဤပရိစ္ဆေဒသည် ပါဠိတော် စာပိုဒ်များ မပါဝင်သော
          အညွှန်းအမျိုးအစား ဖြစ်သည်။
        </p>
      ) : null}

      {sectionEntries.length > 0 ? (
        <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="myanmar-text text-xs font-semibold text-slate-200">
                ဖတ်ပြီး အပိုင်းများ
              </p>
              <p className="myanmar-text mt-0.5 text-[10px] text-slate-500">
                {toMyanmarDigits(readCount)} /{" "}
                {toMyanmarDigits(sectionEntries.length)} အပိုင်း ·{" "}
                {toMyanmarDigits(readPercent)}%
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setReadSections(
                  markSectionsRead(
                    chapter.number,
                    sectionEntries.map((entry) => entry.bookmarkId),
                    !allRead,
                  ),
                )
              }
              className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                allRead
                  ? "border-cetasika/40 bg-cetasika/10 text-cetasika-soft hover:border-cetasika/60"
                  : "border-slate-700/70 bg-slate-800/60 text-slate-400 hover:border-gold-500/40 hover:text-white"
              }`}
            >
              {allRead
                ? "အားလုံး မဖတ်ရသေးဟု ပြန်ထားရန်"
                : "အားလုံး ဖတ်ပြီးအမှတ်ချ"}
            </button>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={readPercent}
            aria-label="ပါဠိတော်အပိုင်းများ ဖတ်ပြီးမှု"
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-cetasika to-cetasika-soft transition-[width] duration-300"
              style={{ width: readPercent + "%" }}
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {chapter.sections.map((section) => {
          const bookmarkId = section.id || section.titlePali;
          const sectionKey = sectionProgressKey(chapter.number, section);
          const isBookmarked = sectionBookmarks.includes(sectionKey);
          const isRead = readSections.includes(sectionKey);
          return (
            <article
              key={bookmarkId}
              className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4 sm:p-5"
            >
              <header className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300/80">
                    {section.id || "Section"}
                  </span>
                  <h3 className="myanmar-text mt-1 text-sm font-semibold text-ink">
                    {section.titleMyanmar || section.titlePali}
                  </h3>
                  {section.titleMyanmar && section.titlePali ? (
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
                      {section.titlePali}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSectionBookmarks(
                        toggleSectionBookmark(
                          chapter.number,
                          bookmarkId,
                        ),
                      )
                    }
                    aria-pressed={isBookmarked}
                    aria-label={
                      (section.titleMyanmar || section.titlePali) +
                      " ကို သိမ်းရန်"
                    }
                    className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                      isBookmarked
                        ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                        : "border-slate-700/70 bg-slate-800/60 text-slate-500 hover:text-white"
                    }`}
                  >
                    {isBookmarked ? "★ သိမ်းထားပြီး" : "☆ သိမ်းရန်"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReadSections(
                        toggleSectionRead(chapter.number, bookmarkId),
                      )
                    }
                    aria-pressed={isRead}
                    aria-label={
                      (section.titleMyanmar || section.titlePali) +
                      " ဖတ်ပြီးအမှတ်ချရန်"
                    }
                    className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                      isRead
                        ? "border-cetasika/40 bg-cetasika/15 text-cetasika-soft"
                        : "border-slate-700/70 bg-slate-800/60 text-slate-500 hover:border-cetasika/40 hover:text-cetasika-soft"
                    }`}
                  >
                    {isRead ? "✓ ဖတ်ပြီး" : "○ မဖတ်ရသေး"}
                  </button>
                </div>
              </header>

              {section.paliMyanmar ? (
                <div className="mt-4 space-y-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      မြန်မာစာ
                    </span>
                    <p
                      className="myanmar-text mt-1 whitespace-pre-line text-slate-200"
                      style={{ fontSize }}
                    >
                      {section.paliMyanmar}
                    </p>
                  </div>

                  {romanVisible && section.paliRoman ? (
                    <div className="border-t border-slate-700/50 pt-3">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Roman
                      </span>
                      <p
                        className="mt-1 whitespace-pre-line leading-relaxed text-slate-400"
                        style={{
                          fontSize: Math.max(FONT_MIN, fontSize - 1),
                        }}
                      >
                        {section.paliRoman}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="mt-3 space-y-2">
                  {section.summary ? (
                    <p className="myanmar-text text-sm text-slate-300">
                      {section.summary}
                    </p>
                  ) : null}
                  <p className="text-xs text-slate-500">
                    ဤအပိုင်းအတွက် ပါဠိစာသား မရှိပါ။
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function ChapterExplorer({ chapterNumber, onBack, onNavigate }) {
  const chapter = getParicchedaByNumber(chapterNumber);
  const [activeTab, setActiveTab] = useState("visual");
  const [mode, setMode] = useState("brief");
  const [selectedItem, setSelectedItem] = useState(null);
  const [romanVisible, setRomanVisible] = useState(true);
  const [fontSize, setFontSize] = useState(17);
  const [bookmarked, setBookmarked] = useState(
    () => chapter !== null && readBookmarks().includes(chapter.number),
  );

  if (!chapter) {
    return (
      <section className="glass-card rounded-2xl p-6">
        <p className="text-sm text-muted">ပရိစ္ဆေဒ မတွေ့ပါ။</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 transition hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Dashboard
        </button>
      </section>
    );
  }

  const previousChapter =
    chapter.number > 1 ? getParicchedaByNumber(chapter.number - 1) : null;
  const nextChapter =
    chapter.number < 9 ? getParicchedaByNumber(chapter.number + 1) : null;
  const selectedEnriched =
    chapter.number === 1 && selectedItem
      ? getEnrichedCitta(selectedItem)
      : null;

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSelectedItem(null);
  };

  const handleFontChange = (delta) => {
    setFontSize((size) =>
      Math.min(FONT_MAX, Math.max(FONT_MIN, size + delta)),
    );
  };

  const toggleBookmark = () => {
    const current = readBookmarks();
    const exists = current.includes(chapter.number);
    const next = exists
      ? current.filter((number) => number !== chapter.number)
      : [...current, chapter.number];
    writeBookmarks(next);
    setBookmarked(!exists);
  };

  return (
    <div className="space-y-5">
      <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-6 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-nibbana/15 blur-[90px]"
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => previousChapter && onNavigate(previousChapter.number)}
                disabled={!previousChapter}
                aria-label={
                  previousChapter
                    ? `ယခင် ပရိစ္ဆေဒ ${toMyanmarDigits(previousChapter.number)} ${previousChapter.nameMyanmar}`
                    : "ယခင် ပရိစ္ဆေဒ မရှိပါ"
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-gold-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span aria-hidden="true">←</span>
                ယခင်
              </button>

              <span className="px-1 text-[11px] font-medium text-slate-500">
                {toMyanmarDigits(chapter.number)} / ၉
              </span>

              <button
                type="button"
                onClick={() => nextChapter && onNavigate(nextChapter.number)}
                disabled={!nextChapter}
                aria-label={
                  nextChapter
                    ? `နောက် ပရိစ္ဆေဒ ${toMyanmarDigits(nextChapter.number)} ${nextChapter.nameMyanmar}`
                    : "နောက် ပရိစ္ဆေဒ မရှိပါ"
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-gold-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                နောက်
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              ပရိစ္ဆေဒ {toMyanmarDigits(chapter.number)} · {chapter.phase}
            </span>
            <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {chapter.nameMyanmar}
            </h1>
            {chapter.titlePaliMyanmar ? (
              <p className="myanmar-text mt-1.5 text-sm text-gold-300/90">
                {chapter.titlePaliMyanmar}
              </p>
            ) : null}
            {chapter.titlePaliRoman ? (
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                {chapter.titlePaliRoman}
              </p>
            ) : null}
            {chapter.keyTopics ? (
              <p className="myanmar-text mt-3 text-sm text-slate-300/90">
                {chapter.keyTopics}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
        <div
          role="tablist"
          aria-label="ပရိစ္ဆေဒ ကြည့်ရှုပုံ ရွေးချယ်ရန်"
          className="flex flex-wrap gap-2 border-b border-slate-700/60 pb-3"
        >
          <button
            type="button"
            role="tab"
            id="chapter-tab-visual"
            aria-selected={activeTab === "visual"}
            aria-controls="chapter-panel-visual"
            onClick={() => setActiveTab("visual")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "visual"
                ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <span aria-hidden="true">▤</span>
            သရုပ်ခွဲဇယား
          </button>
          <button
            type="button"
            role="tab"
            id="chapter-tab-pali"
            aria-selected={activeTab === "pali"}
            aria-controls="chapter-panel-pali"
            onClick={() => setActiveTab("pali")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "pali"
                ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <span aria-hidden="true">❡</span>
            ပါဠိတော်နှင့် ဂါထာများ
          </button>
          {chapter.number === 3 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-pakinnaka"
              aria-selected={activeTab === "pakinnaka"}
              aria-controls="chapter-panel-pakinnaka"
              onClick={() => setActiveTab("pakinnaka")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "pakinnaka"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">✦</span>
              ပကိဏ်းအကျယ်
            </button>
          ) : null}
          {chapter.number === 4 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-vithi"
              aria-selected={activeTab === "vithi"}
              aria-controls="chapter-panel-vithi"
              onClick={() => setActiveTab("vithi")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "vithi"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">⌁</span>
              ဝီထိအကျယ်
            </button>
          ) : null}
          {chapter.number === 5 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-vithimutta"
              aria-selected={activeTab === "vithimutta"}
              aria-controls="chapter-panel-vithimutta"
              onClick={() => setActiveTab("vithimutta")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "vithimutta"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">◌</span>
              ဝီထိမုတ်အကျယ်
            </button>
          ) : null}
          {chapter.number === 6 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-rupa"
              aria-selected={activeTab === "rupa"}
              aria-controls="chapter-panel-rupa"
              onClick={() => setActiveTab("rupa")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "rupa"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">▦</span>
              ရုပ်အကျယ်
            </button>
          ) : null}
          {chapter.number === 7 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-samuccaya"
              aria-selected={activeTab === "samuccaya"}
              aria-controls="chapter-panel-samuccaya"
              onClick={() => setActiveTab("samuccaya")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "samuccaya"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">✧</span>
              သမုစ္စည်းအကျယ်
            </button>
          ) : null}
          {chapter.number === 8 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-paccaya"
              aria-selected={activeTab === "paccaya"}
              aria-controls="chapter-panel-paccaya"
              onClick={() => setActiveTab("paccaya")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "paccaya"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">⛓</span>
              ပစ္စည်းအကျယ်
            </button>
          ) : null}
          {chapter.number === 9 ? (
            <button
              type="button"
              role="tab"
              id="chapter-tab-kammatthana"
              aria-selected={activeTab === "kammatthana"}
              aria-controls="chapter-panel-kammatthana"
              onClick={() => setActiveTab("kammatthana")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "kammatthana"
                  ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <span aria-hidden="true">☸</span>
              ကမ္မဋ္ဌာန်းအကျယ်
            </button>
          ) : null}
        </div>

        <div className="mt-4">
          {activeTab === "visual" ? (
            <div
              role="tabpanel"
              id="chapter-panel-visual"
              aria-labelledby="chapter-tab-visual"
            >
              <VisualBreakdown
                chapter={chapter}
                mode={mode}
                onModeChange={handleModeChange}
                onSelect={setSelectedItem}
              />
            </div>
          ) : null}

          {activeTab === "pali" ? (
            <div
              role="tabpanel"
              id="chapter-panel-pali"
              aria-labelledby="chapter-tab-pali"
            >
              <PaliReader
                chapter={chapter}
                fontSize={fontSize}
                romanVisible={romanVisible}
                bookmarked={bookmarked}
                onFontChange={handleFontChange}
                onToggleRoman={() => setRomanVisible((value) => !value)}
                onToggleBookmark={toggleBookmark}
              />
            </div>
          ) : null}

          {activeTab === "pakinnaka" && chapter.number === 3 ? (
            <div
              role="tabpanel"
              id="chapter-panel-pakinnaka"
              aria-labelledby="chapter-tab-pakinnaka"
            >
              <PakinnakaEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "vithi" && chapter.number === 4 ? (
            <div
              role="tabpanel"
              id="chapter-panel-vithi"
              aria-labelledby="chapter-tab-vithi"
            >
              <VithiEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "vithimutta" && chapter.number === 5 ? (
            <div
              role="tabpanel"
              id="chapter-panel-vithimutta"
              aria-labelledby="chapter-tab-vithimutta"
            >
              <VithimuttaEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "rupa" && chapter.number === 6 ? (
            <div
              role="tabpanel"
              id="chapter-panel-rupa"
              aria-labelledby="chapter-tab-rupa"
            >
              <RupaEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "samuccaya" && chapter.number === 7 ? (
            <div
              role="tabpanel"
              id="chapter-panel-samuccaya"
              aria-labelledby="chapter-tab-samuccaya"
            >
              <SamuccayaEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "paccaya" && chapter.number === 8 ? (
            <div
              role="tabpanel"
              id="chapter-panel-paccaya"
              aria-labelledby="chapter-tab-paccaya"
            >
              <PaccayaEnrichedPanel />
            </div>
          ) : null}

          {activeTab === "kammatthana" && chapter.number === 9 ? (
            <div
              role="tabpanel"
              id="chapter-panel-kammatthana"
              aria-labelledby="chapter-tab-kammatthana"
            >
              <KammatthanaEnrichedPanel />
            </div>
          ) : null}
        </div>
      </section>

      {selectedItem ? (
        <ItemDetail
          item={selectedItem}
          enriched={selectedEnriched}
          onClose={() => setSelectedItem(null)}
        />
      ) : null}
    </div>
  );
}
