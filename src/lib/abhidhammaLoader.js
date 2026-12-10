import matikaJson from "./data/matika.json";
import cittaJson from "./data/1_citta_pariccheda_full_pali-v3.json";
import cetasikaJson from "./data/2_cetasika_pariccheda_full_pali.json";
import pakinnakaJson from "./data/3_pakinnaka_pariccheda_full_pali.json";
import vithiJson from "./data/4_vithi_pariccheda_full_pali.json";
import vithimuttaJson from "./data/5_vithimutta_pariccheda_full_pali.json";
import rupaJson from "./data/6_rupa_pariccheda_full_pali.json";
import samuccayaJson from "./data/7_samuccaya_pali_terms_data.json";
import paccayaJson from "./data/8_paccaya_pariccheda_structured.json";
import kammatthanaJson from "./data/9_kammatthana_pariccheda_structured.json";
import examJson from "./data/10_abhidhamma_9_chapters_exam_summary.json";

const CHAPTER_SOURCES = [
  cittaJson,
  cetasikaJson,
  pakinnakaJson,
  vithiJson,
  vithimuttaJson,
  rupaJson,
  samuccayaJson,
  paccayaJson,
  kammatthanaJson,
];

const PARICCHEDA_NUMBERS = Array.from({ length: 9 }, (_, index) => index + 1);

const LEAF_NAME_KEYS = ["pali_roman", "pali_myanmar", "myanmar", "myanmar_name"];

const MYANMAR_RANGE = /[\u1000-\u109F]/;

function isLeafItem(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const hasName = LEAF_NAME_KEYS.some(
    (key) => typeof value[key] === "string" && value[key].trim(),
  );
  if (!hasName) return false;
  return !Object.values(value).some((entry) => Array.isArray(entry));
}

function countLeafItems(value) {
  if (!value || typeof value !== "object") return 0;

  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(isLeafItem)) return value.length;
    return value.reduce((total, entry) => total + countLeafItems(entry), 0);
  }

  return Object.values(value).reduce(
    (total, entry) => total + countLeafItems(entry),
    0,
  );
}

function splitBilingualTitle(title) {
  const value = typeof title === "string" ? title.trim() : "";
  const match = /^(.+?)\s*\(([^)]*)\)\s*$/.exec(value);
  if (match && MYANMAR_RANGE.test(match[2])) {
    return { pali: match[1].trim(), myanmar: match[2].trim() };
  }
  return { pali: value, myanmar: "" };
}

function findStructuredBlock(source) {
  if (!source || typeof source !== "object") return null;
  const key = Object.keys(source).find((entry) =>
    entry.startsWith("structured_"),
  );
  return key ? source[key] ?? null : null;
}

function normalizeSections(source) {
  if (Array.isArray(source?.full_pali_text_sections)) {
    return source.full_pali_text_sections.map((section) => ({
      id: section.section_id ?? "",
      titlePali: section.title_pali ?? "",
      titleMyanmar: "",
      type: section.type ?? "",
      paliMyanmar: section.pali_myanmar ?? "",
      paliRoman: section.pali_roman ?? "",
      summary: "",
      raw: section,
    }));
  }

  if (Array.isArray(source?.section_summaries)) {
    return source.section_summaries.map((section) => ({
      id: section.section_id ?? "",
      titlePali: section.title_pali_roman ?? "",
      titleMyanmar: section.title_myanmar ?? "",
      type: "",
      paliMyanmar: "",
      paliRoman: "",
      summary: section.summary_myanmar ?? "",
      raw: section,
    }));
  }

  if (Array.isArray(source?.sections)) {
    return source.sections.map((section) => {
      const title = splitBilingualTitle(section.title_pali);
      return {
        id: section.section_id ?? "",
        titlePali: title.pali,
        titleMyanmar: title.myanmar,
        type: "",
        paliMyanmar: "",
        paliRoman: "",
        summary: "",
        raw: section,
      };
    });
  }

  return [];
}

function normalizeMatika() {
  const phases = Array.isArray(matikaJson.study_sequence)
    ? matikaJson.study_sequence.map((phase) => ({
        number: Number(phase.phase_number),
        name: phase.phase_name ?? "",
        numbers: Array.isArray(phase.pariccheda_numbers)
          ? phase.pariccheda_numbers.map(Number)
          : [],
        names: Array.isArray(phase.pariccheda_names)
          ? phase.pariccheda_names
          : [],
        summary: phase.summary ?? "",
      }))
    : [];

  const paricchedas = Array.isArray(matikaJson.paricchedas)
    ? matikaJson.paricchedas.map((entry) => ({
        number: Number(entry.pariccheda_number),
        nameMyanmar: entry.name_myanmar ?? "",
        phase: entry.study_phase ?? "",
        keyTopics: entry.key_topics ?? "",
      }))
    : [];

  return {
    treatise: matikaJson.treatise ?? {},
    phases,
    paricchedas,
  };
}

const matika = normalizeMatika();

const baseByNumber = new Map(
  matika.paricchedas.map((entry) => [entry.number, entry]),
);

const sourceByNumber = new Map();
CHAPTER_SOURCES.forEach((source, index) => {
  const number = Number(source?.metadata?.chapter_number) || index + 1;
  sourceByNumber.set(number, source);
});

function phaseNumberFor(number) {
  const matched = matika.phases.find((phase) =>
    phase.numbers.includes(number),
  );
  return matched ? matched.number : null;
}

function buildPariccheda(number) {
  const base = baseByNumber.get(number) ?? {
    number,
    nameMyanmar: "",
    phase: "",
    keyTopics: "",
  };
  const source = sourceByNumber.get(number) ?? {};
  const metadata = source.metadata ?? {};
  const structured =
    findStructuredBlock(source) ??
    (Array.isArray(source.sections) ? { sections: source.sections } : null);
  const sections = normalizeSections(source);

  return {
    number,
    nameMyanmar: base.nameMyanmar || `ပရိစ္ဆေဒ ${number}`,
    phase: base.phase || "",
    phaseNumber: phaseNumberFor(number),
    keyTopics: base.keyTopics || "",
    titlePaliRoman:
      metadata.chapter_title_pali_roman ??
      metadata.chapter_title_pali ??
      "",
    titlePaliMyanmar:
      metadata.chapter_title_pali_myanmar ||
      splitBilingualTitle(metadata.chapter_title_pali).myanmar ||
      "",
    sections,
    counts: {
      sections: sections.length,
      items: countLeafItems(structured),
    },
    summaryCounts: structured?.summary_counts ?? null,
    structured,
    metadata,
  };
}

const allParicchedas = PARICCHEDA_NUMBERS.map(buildPariccheda);

const paricchedaByNumber = new Map(
  allParicchedas.map((entry) => [entry.number, entry]),
);

export function getMatikaData() {
  return matika;
}

export function getAllParicchedas() {
  return allParicchedas;
}

export function getParicchedaByNumber(number) {
  return paricchedaByNumber.get(Number(number)) ?? null;
}

export function getExamSummary() {
  return examJson;
}

export function getExamPointsByChapter(number) {
  const chapter = Array.isArray(examJson?.chapters)
    ? examJson.chapters.find(
        (entry) => Number(entry.chapter_number) === Number(number),
      )
    : null;
  return Array.isArray(chapter?.key_exam_points)
    ? chapter.key_exam_points
    : [];
}
