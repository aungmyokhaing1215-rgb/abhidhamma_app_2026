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
import enrichedCittaJson from "./data/001_abhidhamma_cittas_89_121_enriched.json";
import enrichedCetasikaJson from "./data/002_abhidhamma_cetasikas_52_enriched.json";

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

function pairEnrichedValues(lists) {
  const pali = Array.isArray(lists?.pali) ? lists.pali : [];
  const en = Array.isArray(lists?.en) ? lists.en : [];
  const mm = Array.isArray(lists?.mm) ? lists.mm : [];
  const length = Math.max(pali.length, en.length, mm.length);

  return Array.from({ length }, (_, index) => ({
    pali: pali[index] ?? "",
    en: en[index] ?? "",
    mm: mm[index] ?? "",
  }));
}

function normalizeEnrichedCitta(entry) {
  if (!entry || typeof entry !== "object") return null;

  const cetasikas = entry.cetasikas ?? {};
  const cetasikaItems = pairEnrichedValues(cetasikas);
  const arammana = entry["ārammaṇa"] ?? entry.arammana ?? {};
  const bhumi = entry["bhūmi"] ?? entry.bhumi ?? {};
  const roots = entry.roots ?? {};

  return {
    ...entry,
    id89: Number(entry.id_89) || null,
    id121: Number(entry.id_121) || null,
    paliRoman: entry.pali ?? "",
    english: entry.en ?? "",
    myanmar: entry.mm ?? "",
    definition: entry.definition ?? { en: "", mm: "" },
    cetasikas: {
      ...cetasikas,
      count:
        Number(cetasikas.count) ||
        Math.max(
          Array.isArray(cetasikas.pali) ? cetasikas.pali.length : 0,
          Array.isArray(cetasikas.en) ? cetasikas.en.length : 0,
          Array.isArray(cetasikas.mm) ? cetasikas.mm.length : 0,
        ),
      items: cetasikaItems,
    },
    roots: {
      ...roots,
      items: pairEnrichedValues(roots),
    },
    arammana: {
      ...arammana,
      items: pairEnrichedValues(arammana),
      noteMm: arammana.note_mm ?? "",
    },
    bhumi: {
      ...bhumi,
      items: pairEnrichedValues(bhumi),
      noteMm: bhumi.note_mm ?? "",
    },
  };
}

const enrichedCittas89 = (
  Array.isArray(enrichedCittaJson.cittas_89)
    ? enrichedCittaJson.cittas_89
    : []
)
  .map(normalizeEnrichedCitta)
  .filter(Boolean);

const enrichedCittas121 = (
  Array.isArray(enrichedCittaJson.cittas_121)
    ? enrichedCittaJson.cittas_121
    : []
)
  .map(normalizeEnrichedCitta)
  .filter(Boolean);

const enrichedBy89 = new Map();
const enrichedBy121 = new Map();
const enrichedByPali = new Map();
const enrichedByMm = new Map();
const enrichedByEn = new Map();

function normalizedLookup(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u1000-\u109f]+/g, "");
}

function indexEnrichedCitta(entry, preferExisting = true) {
  if (!entry) return;
  if (entry.id89 != null && !enrichedBy89.has(entry.id89)) {
    enrichedBy89.set(entry.id89, entry);
  }
  if (entry.id121 != null && !enrichedBy121.has(entry.id121)) {
    enrichedBy121.set(entry.id121, entry);
  }

  const pali = normalizedLookup(entry.paliRoman);
  const mm = normalizedLookup(entry.myanmar);
  const en = String(entry.english ?? "").trim().toLowerCase();

  if (pali && (!preferExisting || !enrichedByPali.has(pali))) {
    enrichedByPali.set(pali, entry);
  }
  if (mm && (!preferExisting || !enrichedByMm.has(mm))) {
    enrichedByMm.set(mm, entry);
  }
  if (en && (!preferExisting || !enrichedByEn.has(en))) {
    enrichedByEn.set(en, entry);
  }
}

enrichedCittas89.forEach((entry) => indexEnrichedCitta(entry, true));
enrichedCittas121.forEach((entry) => indexEnrichedCitta(entry, true));

export function getEnrichedSource() {
  return enrichedCittaJson.source ?? "";
}

export function getEnrichedCittaCounts() {
  return {
    ...(enrichedCittaJson.counts ?? {}),
    loaded_89: enrichedCittas89.length,
    loaded_121: enrichedCittas121.length,
  };
}

export function getEnrichedCittas89() {
  return enrichedCittas89;
}

export function getEnrichedCittas121() {
  return enrichedCittas121;
}

export function getEnrichedCitta(value) {
  if (value && typeof value === "object") {
    if (value.id_121 != null) {
      const by121 = enrichedBy121.get(Number(value.id_121));
      if (by121) return by121;
    }
    if (value.id_89 != null) {
      const by89 = enrichedBy89.get(Number(value.id_89));
      if (by89) return by89;
    }
    if (value.id != null) {
      const numericId = Number(value.id);
      if (Number.isFinite(numericId)) {
        return (
          enrichedBy89.get(numericId) ??
          enrichedBy121.get(numericId) ??
          null
        );
      }
    }

    const pali = value.pali_roman ?? value.pali;
    const mm = value.myanmar ?? value.mm;
    const en = value.en;
    if (pali) return getEnrichedCitta(String(pali));
    if (mm) return getEnrichedCitta(String(mm));
    if (en) return getEnrichedCitta(String(en));
    return null;
  }

  const raw = String(value ?? "").trim();
  if (!raw) return null;

  if (/^\d+$/.test(raw)) {
    const numericId = Number(raw);
    return (
      enrichedBy89.get(numericId) ??
      enrichedBy121.get(numericId) ??
      null
    );
  }

  const normalized = normalizedLookup(raw);
  return (
    enrichedByPali.get(normalized) ??
    enrichedByMm.get(normalized) ??
    enrichedByEn.get(raw.toLowerCase()) ??
    null
  );
}

function normalizeCetasikaEntry(entry) {
  if (!entry || typeof entry !== "object") return null;

  return {
    ...entry,
    id: Number(entry.id) || null,
    paliRoman: entry.pali ?? "",
    paliMyanmar: entry.pali_mm ?? "",
    english: entry.en ?? "",
    myanmar: entry.mm ?? "",
    category: entry.category ?? {
      id: "",
      pali: "",
      en: "",
      mm: "",
    },
    subgroup: entry.subgroup ?? {
      id: "",
      pali: "",
      en: "",
      mm: "",
    },
    theme: entry.theme ?? {},
    shortDesc: entry.short_desc ?? { en: "", mm: "" },
    definition: entry.definition ?? { en: "", mm: "" },
    fourFold: entry.four_fold ?? {},
    everydayExample: entry.everyday_example ?? { en: "", mm: "" },
    associatedCittas: entry.associated_cittas ?? null,
  };
}

const enrichedCetasikas = (
  Array.isArray(enrichedCetasikaJson.cetasikas)
    ? enrichedCetasikaJson.cetasikas
    : []
)
  .map(normalizeCetasikaEntry)
  .filter(Boolean);

const cetasikaById = new Map(
  enrichedCetasikas.map((entry) => [entry.id, entry]),
);

const baseCetasikaCategories = Array.isArray(enrichedCetasikaJson.categories)
  ? enrichedCetasikaJson.categories
  : [];

const cetasikaCategories = baseCetasikaCategories
  .filter((category) => Array.isArray(category.subgroups))
  .map((category) => {
    const categoryItems = enrichedCetasikas.filter(
      (entry) => entry.category.id === category.id,
    );
    const subgroups = (category.subgroups ?? []).map((subgroup) => ({
      ...subgroup,
      count:
        categoryItems.filter(
          (entry) => entry.subgroup.id === subgroup.id,
        ).length ||
        Number(subgroup.count) ||
        0,
      items: categoryItems.filter(
        (entry) => entry.subgroup.id === subgroup.id,
      ),
    }));

    return {
      ...category,
      count: categoryItems.length || Number(category.count) || 0,
      items: categoryItems,
      subgroups,
    };
  });

const cetasikaCounts = {
  total: enrichedCetasikas.length,
  annasamana:
    enrichedCetasikas.filter(
      (entry) => entry.category.id === "annasamana",
    ).length,
  akusala:
    enrichedCetasikas.filter((entry) => entry.category.id === "akusala")
      .length,
  sobhana:
    enrichedCetasikas.filter((entry) => entry.category.id === "sobhana")
      .length,
};

const cetasikaGuide = {
  source: enrichedCetasikaJson.source ?? "",
  chapter: enrichedCetasikaJson.chapter ?? {},
  counts: cetasikaCounts,
  categories: cetasikaCategories,
  allCategories: baseCetasikaCategories,
  cetasikas: enrichedCetasikas,
  quizPresets: Array.isArray(enrichedCetasikaJson.quiz_presets)
    ? enrichedCetasikaJson.quiz_presets
    : [],
};

export function getCetasikaGuideData() {
  return cetasikaGuide;
}

export function getCetasikaCounts() {
  return cetasikaCounts;
}

export function getCetasikaCategories() {
  return cetasikaCategories;
}

export function getCetasikas() {
  return enrichedCetasikas;
}

export function getCetasikaById(id) {
  if (id == null) return null;
  return cetasikaById.get(Number(id)) ?? null;
}

export function getCetasikaSubgroups(categoryId) {
  const category = cetasikaCategories.find(
    (entry) => entry.id === categoryId,
  );
  return category?.subgroups ?? [];
}


