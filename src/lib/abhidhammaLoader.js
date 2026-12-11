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
import enrichedPakinnakaJson from "./data/003_abhidhamma_pakinnaka_enriched.json";
import enrichedVithiJson from "./data/004_abhidhamma_vithi_enriched.json";
import enrichedVithimuttaJson from "./data/005_abhidhamma_vithimut_enriched.json";
import enrichedRupaJson from "./data/006_abhidhamma_rupa_enriched.json";
import enrichedSamuccayaJson from "./data/007_abhidhamma_samuccaya_enriched.json";
import enrichedPaccayaJson from "./data/008_abhidhamma_paccaya_enriched.json";
import enrichedKammatthanaJson from "./data/009_abhidhamma_kammatthana_enriched.json";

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

function normalizePakinnakaItem(item) {
  if (!item || typeof item !== "object") return null;

  return {
    ...item,
    id: item.id ?? "",
    code: item.code ?? "",
    nameMy: item.name_my ?? "",
    nameEn: item.name_en ?? "",
    paliMyanmar: item.pali_my ?? "",
    paliRoman: item.pali_roman ?? "",
    meaningMy: item.meaning_my ?? "",
    meaningEn: item.meaning_en ?? "",
    categoryType: item.category_type ?? "",
    associatedCittaCount: Number(item.associated_citta_count) || 0,
    associatedCittasMy: item.associated_cittas_my ?? "",
    associatedCittasEn: item.associated_cittas_en ?? "",
    cittaIds: Array.isArray(item.citta_ids)
      ? item.citta_ids.map(Number).filter(Number.isFinite)
      : [],
    note: item.note_89_vs_121 ?? "",
  };
}

const pakinnakaSections = (
  Array.isArray(enrichedPakinnakaJson.sections)
    ? enrichedPakinnakaJson.sections
    : []
)
  .map((section) => {
    const items = (Array.isArray(section.items) ? section.items : [])
      .map(normalizePakinnakaItem)
      .filter(Boolean);

    return {
      ...section,
      titleMy: section.title_my ?? "",
      titleEn: section.title_en ?? "",
      subtitlePaliRoman: section.subtitle_pali_roman ?? "",
      descriptionMy: section.description_my ?? "",
      descriptionEn: section.description_en ?? "",
      items,
      count: items.length || Number(section.count) || 0,
    };
  })
  .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));

const pakinnakaSummaryStats = (
  Array.isArray(enrichedPakinnakaJson.summary_stats)
    ? enrichedPakinnakaJson.summary_stats
    : []
).map((stat, index) => {
  const section = pakinnakaSections[index];
  return {
    ...stat,
    labelMy: stat.label_my ?? "",
    labelEn: stat.label_en ?? "",
    count: Number(stat.count) || section?.items.length || 0,
    sectionId: section?.id ?? "",
  };
});

const pakinnakaItems = pakinnakaSections.flatMap((section) =>
  section.items.map((item) => ({ ...item, sectionId: section.id })),
);

const pakinnakaByKey = new Map();

function indexPakinnakaItem(item) {
  const keys = [
    item.id,
    item.code,
    normalizedLookup(item.paliMyanmar),
    normalizedLookup(item.paliRoman),
    normalizedLookup(item.nameMy),
    normalizedLookup(item.nameEn),
  ].filter(Boolean);

  for (const key of keys) {
    if (!pakinnakaByKey.has(key)) pakinnakaByKey.set(key, item);
  }
}

pakinnakaItems.forEach(indexPakinnakaItem);

export function getPakinnakaGuideData() {
  return {
    chapter: enrichedPakinnakaJson.chapter ?? 3,
    id: enrichedPakinnakaJson.id ?? "",
    titleMy: enrichedPakinnakaJson.title_my ?? "",
    titleEn: enrichedPakinnakaJson.title_en ?? "",
    titlePaliMy: enrichedPakinnakaJson.title_pali_my ?? "",
    titlePaliRoman: enrichedPakinnakaJson.title_pali_roman ?? "",
    cittaReferenceBase: enrichedPakinnakaJson.citta_reference_base ?? "",
    summaryStats: pakinnakaSummaryStats,
    sections: pakinnakaSections,
    items: pakinnakaItems,
  };
}

export function getPakinnakaSections() {
  return pakinnakaSections;
}

export function getPakinnakaItem(value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      getPakinnakaItem(value.id) ??
      getPakinnakaItem(value.code) ??
      getPakinnakaItem(value.pali_my ?? value.pali_myanmar) ??
      getPakinnakaItem(value.pali_roman) ??
      getPakinnakaItem(value.name_my ?? value.myanmar_name) ??
      getPakinnakaItem(value.name_en) ??
      null
    );
  }

  const raw = String(value).trim();
  if (!raw) return null;
  return (
    pakinnakaByKey.get(raw) ??
    pakinnakaByKey.get(normalizedLookup(raw)) ??
    null
  );
}

function normalizeVithiStage(stage) {
  if (!stage || typeof stage !== "object") return null;

  return {
    ...stage,
    stageId: stage.stage_id ?? "",
    code: stage.code ?? "",
    paliRoman: stage.pali ?? "",
    english: stage.en ?? "",
    myanmar: stage.mm ?? "",
    definition: stage.definition ?? { en: "", mm: "" },
    linkedIds: stage.linked_ids ?? {},
  };
}

function normalizeVithiProcess(process) {
  if (!process || typeof process !== "object") return null;

  return {
    ...process,
    processId: process.vithi_id ?? "",
    code: process.code ?? "",
    paliRoman: process.pali ?? "",
    english: process.en ?? "",
    myanmar: process.mm ?? "",
    momentCount: Number(process.moment_count) || 0,
    sequenceCodes: Array.isArray(process.sequence_codes)
      ? process.sequence_codes
      : [],
    linkedStageIds: Array.isArray(process.linked_stage_ids)
      ? process.linked_stage_ids
      : [],
    definition: process.definition ?? { en: "", mm: "" },
  };
}

const vithiStages = (
  Array.isArray(enrichedVithiJson.vithi_stages)
    ? enrichedVithiJson.vithi_stages
    : []
)
  .map(normalizeVithiStage)
  .filter(Boolean);

const vithiProcessTypes = (
  Array.isArray(enrichedVithiJson.vithi_process_types)
    ? enrichedVithiJson.vithi_process_types
    : []
)
  .map(normalizeVithiProcess)
  .filter(Boolean);

const vithiStageByKey = new Map();
for (const stage of vithiStages) {
  for (const key of [
    stage.stageId,
    stage.code,
    normalizedLookup(stage.paliRoman),
    normalizedLookup(stage.myanmar),
    normalizedLookup(stage.english),
  ]) {
    if (key && !vithiStageByKey.has(key)) vithiStageByKey.set(key, stage);
  }
}

export function getVithiGuideData() {
  return {
    source: enrichedVithiJson.source ?? "",
    chapter: enrichedVithiJson.chapter ?? {},
    linkedFiles: enrichedVithiJson.linked_files ?? {},
    stages: vithiStages,
    processTypes: vithiProcessTypes,
  };
}

export function getVithiStages() {
  return vithiStages;
}

export function getVithiProcessTypes() {
  return vithiProcessTypes;
}

export function getVithiStage(value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      getVithiStage(value.stage_id ?? value.stageId ?? value.code) ??
      getVithiStage(value.pali_roman ?? value.pali) ??
      getVithiStage(value.myanmar ?? value.mm) ??
      null
    );
  }

  const raw = String(value).trim();
  if (!raw) return null;
  return (
    vithiStageByKey.get(raw) ??
    vithiStageByKey.get(normalizedLookup(raw)) ??
    null
  );
}

function normalizeVithimuttaCittaRef(ref) {
  if (!ref || typeof ref !== "object") return null;
  return {
    ...ref,
    id89: Number(ref.id_89) || null,
    id121: Number(ref.id_121) || null,
    roleNoteMm: ref.role_note_mm ?? "",
  };
}

function normalizeVithimuttaFunction(entry) {
  if (!entry || typeof entry !== "object") return null;
  return {
    ...entry,
    id: entry.id ?? "",
    functionPali: entry.function_pali ?? "",
    nameEn: entry.name_en ?? "",
    nameMm: entry.name_mm ?? "",
    stageOrder: Number(entry.stage_order) || 0,
    definition: entry.definition ?? { en: "", mm: "" },
    cittaRefs: (Array.isArray(entry.citta_refs) ? entry.citta_refs : [])
      .map(normalizeVithimuttaCittaRef)
      .filter(Boolean),
    cetasikaIds: Array.isArray(entry.cetasika_ids)
      ? entry.cetasika_ids.map(Number).filter(Number.isFinite)
      : [],
  };
}

function normalizeVithimuttaCitta(entry) {
  if (!entry || typeof entry !== "object") return null;
  return {
    ...entry,
    vithimuttaId: entry.vithimutta_id ?? "",
    id89: Number(entry.id_89) || null,
    id121: Number(entry.id_121) || null,
    paliRoman: entry.pali ?? "",
    english: entry.en ?? "",
    myanmar: entry.mm ?? "",
    functions: Array.isArray(entry.functions) ? entry.functions : [],
    role: entry.vithimutta_role ?? { en: "", mm: "" },
    definition: entry.definition ?? { en: "", mm: "" },
    cetasikaIds: Array.isArray(entry.cetasika_ids)
      ? entry.cetasika_ids.map(Number).filter(Number.isFinite)
      : [],
  };
}

const vithimuttaOverview = enrichedVithimuttaJson.overview ?? {};
const vithimuttaFunctions = (
  Array.isArray(enrichedVithimuttaJson.vithimutta_functions)
    ? enrichedVithimuttaJson.vithimutta_functions
    : []
)
  .map(normalizeVithimuttaFunction)
  .filter(Boolean)
  .sort((a, b) => a.stageOrder - b.stageOrder);

const vithimuttaCittas = (
  Array.isArray(enrichedVithimuttaJson.vithimutta_cittas)
    ? enrichedVithimuttaJson.vithimutta_cittas
    : []
)
  .map(normalizeVithimuttaCitta)
  .filter(Boolean);

const vithimuttaCittaByKey = new Map();
for (const citta of vithimuttaCittas) {
  for (const key of [
    citta.vithimuttaId,
    citta.id89,
    citta.id121,
    normalizedLookup(citta.paliRoman),
    normalizedLookup(citta.myanmar),
    normalizedLookup(citta.english),
  ]) {
    if (key != null && !vithimuttaCittaByKey.has(String(key))) {
      vithimuttaCittaByKey.set(String(key), citta);
    }
  }
}

export function getVithimuttaGuideData() {
  return {
    schemaVersion: enrichedVithimuttaJson.schema_version ?? "",
    fileName: enrichedVithimuttaJson.file_name ?? "",
    source: enrichedVithimuttaJson.source ?? "",
    links: enrichedVithimuttaJson.links ?? {},
    overview: {
      ...vithimuttaOverview,
      termPali: vithimuttaOverview.term_pali ?? "",
      termEn: vithimuttaOverview.term_en ?? "",
      termMm: vithimuttaOverview.term_mm ?? "",
      definition: vithimuttaOverview.definition ?? { en: "", mm: "" },
    },
    functions: vithimuttaFunctions,
    cittas: vithimuttaCittas,
  };
}

export function getVithimuttaFunctions() {
  return vithimuttaFunctions;
}

export function getVithimuttaCittas() {
  return vithimuttaCittas;
}

export function getVithimuttaCitta(value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      getVithimuttaCitta(value.vithimutta_id ?? value.vithimuttaId) ??
      getVithimuttaCitta(value.id_89 ?? value.id89) ??
      getVithimuttaCitta(value.id_121 ?? value.id121) ??
      getVithimuttaCitta(value.pali ?? value.pali_roman) ??
      getVithimuttaCitta(value.mm ?? value.myanmar) ??
      null
    );
  }

  return vithimuttaCittaByKey.get(String(value)) ?? null;
}

function normalizeRupaOrigin(entry) {
  if (!entry || typeof entry !== "object") return null;
  return {
    ...entry,
    id: entry.id ?? "",
    paliRoman: entry.pali ?? "",
    nameEn: entry.name_en ?? "",
    nameMm: entry.name_mm ?? "",
    definition: entry.definition ?? { en: "", mm: "" },
    linkedCittaIds89: Array.isArray(entry.linked_citta_ids_89)
      ? entry.linked_citta_ids_89.map(Number)
      : [],
    linkedCetasikaIds: Array.isArray(entry.linked_cetasika_ids)
      ? entry.linked_cetasika_ids.map(Number)
      : [],
    linkedVithimuttaIds: Array.isArray(entry.linked_vithimutta_ids)
      ? entry.linked_vithimutta_ids
      : [],
  };
}

function normalizeRupaType(entry) {
  if (!entry || typeof entry !== "object") return null;
  return {
    ...entry,
    id: entry.id ?? "",
    number: Number(entry.number) || 0,
    paliRoman: entry.pali ?? "",
    nameEn: entry.name_en ?? "",
    nameMm: entry.name_mm ?? "",
    category: entry.category ?? "",
    isNippanna: Boolean(entry.is_nippanna),
    origins: Array.isArray(entry.origins) ? entry.origins : [],
    definition: entry.definition ?? { en: "", mm: "" },
    linkedCittaIds89: Array.isArray(entry.linked_citta_ids_89)
      ? entry.linked_citta_ids_89.map(Number)
      : [],
    linkedCetasikaIds: Array.isArray(entry.linked_cetasika_ids)
      ? entry.linked_cetasika_ids.map(Number)
      : [],
    linkedVithimuttaIds: Array.isArray(entry.linked_vithimutta_ids)
      ? entry.linked_vithimutta_ids
      : [],
  };
}

const rupaOverviewRaw = enrichedRupaJson.overview ?? {};
const rupaOrigins = (
  Array.isArray(enrichedRupaJson.rupa_origins)
    ? enrichedRupaJson.rupa_origins
    : []
)
  .map(normalizeRupaOrigin)
  .filter(Boolean);

const rupaTypes = (
  Array.isArray(enrichedRupaJson.rupa_types_28)
    ? enrichedRupaJson.rupa_types_28
    : []
)
  .map(normalizeRupaType)
  .filter(Boolean)
  .sort((a, b) => a.number - b.number);

const rupaTypeByKey = new Map();
for (const rupa of rupaTypes) {
  for (const key of [
    rupa.id,
    rupa.number,
    normalizedLookup(rupa.paliRoman),
    normalizedLookup(rupa.nameMm),
    normalizedLookup(rupa.nameEn),
  ]) {
    if (key != null && !rupaTypeByKey.has(String(key))) {
      rupaTypeByKey.set(String(key), rupa);
    }
  }
}

export function getRupaGuideData() {
  return {
    schemaVersion: enrichedRupaJson.schema_version ?? "",
    source: enrichedRupaJson.source ?? "",
    links: enrichedRupaJson.links ?? {},
    overview: {
      ...rupaOverviewRaw,
      termPali: rupaOverviewRaw.term_pali ?? "",
      termEn: rupaOverviewRaw.term_en ?? "",
      termMm: rupaOverviewRaw.term_mm ?? "",
      totalTypes: Number(rupaOverviewRaw.total_types) || rupaTypes.length,
      primaryGroups: rupaOverviewRaw.primary_groups ?? {},
      definition: rupaOverviewRaw.definition ?? { en: "", mm: "" },
    },
    origins: rupaOrigins,
    types: rupaTypes,
  };
}

export function getRupaOrigins() {
  return rupaOrigins;
}

export function getRupaTypes() {
  return rupaTypes;
}

export function getRupaType(value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      getRupaType(value.id) ??
      getRupaType(value.number) ??
      getRupaType(value.pali ?? value.pali_roman) ??
      getRupaType(value.name_mm ?? value.mm) ??
      null
    );
  }
  return rupaTypeByKey.get(String(value)) ?? null;
}

function pairSamuccayaItems(items) {
  const pali = Array.isArray(items?.pali) ? items.pali : [];
  const en = Array.isArray(items?.en) ? items.en : [];
  const mm = Array.isArray(items?.mm) ? items.mm : [];
  const length = Math.max(pali.length, en.length, mm.length);

  return Array.from({ length }, (_, index) => ({
    pali: pali[index] ?? "",
    en: en[index] ?? "",
    mm: mm[index] ?? "",
  }));
}

const samuccayaCategories = (
  Array.isArray(enrichedSamuccayaJson.samuccaya_categories)
    ? enrichedSamuccayaJson.samuccaya_categories
    : []
).map((category) => {
  const items = pairSamuccayaItems(category.items);
  return {
    ...category,
    idSamuccaya: Number(category.id_samuccaya) || null,
    paliRoman: category.pali ?? "",
    english: category.en ?? "",
    myanmar: category.mm ?? "",
    division: category.division ?? { pali: "", en: "", mm: "" },
    count: items.length || Number(category.count) || 0,
    items,
    definition: category.definition ?? { en: "", mm: "" },
    links: category.links ?? {},
  };
});

const samuccayaByKey = new Map();
for (const category of samuccayaCategories) {
  for (const key of [
    category.idSamuccaya,
    normalizedLookup(category.paliRoman),
    normalizedLookup(category.myanmar),
    normalizedLookup(category.english),
  ]) {
    if (key != null && !samuccayaByKey.has(String(key))) {
      samuccayaByKey.set(String(key), category);
    }
  }
}

export function getSamuccayaGuideData() {
  return {
    source: enrichedSamuccayaJson.source ?? "",
    bookTitle: enrichedSamuccayaJson.book_title ?? {},
    chapter: enrichedSamuccayaJson.chapter ?? {},
    foreignKeyReference:
      enrichedSamuccayaJson.foreign_key_reference ?? {},
    counts: enrichedSamuccayaJson.counts ?? {},
    cittaIndex: enrichedSamuccayaJson.citta_index ?? {},
    categories: samuccayaCategories,
  };
}

export function getSamuccayaCategories() {
  return samuccayaCategories;
}

export function getSamuccayaCategory(value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      getSamuccayaCategory(value.id_samuccaya ?? value.idSamuccaya) ??
      getSamuccayaCategory(value.pali ?? value.pali_roman) ??
      getSamuccayaCategory(value.mm ?? value.myanmar) ??
      null
    );
  }
  return samuccayaByKey.get(String(value)) ?? null;
}

function buildConditionalityGuide(json, categoriesKey, idKey) {
  const categories = (
    Array.isArray(json?.[categoriesKey]) ? json[categoriesKey] : []
  ).map((category) => {
    const items = pairSamuccayaItems(category.items);
    return {
      ...category,
      id: Number(category[idKey]) || null,
      paliRoman: category.pali ?? "",
      english: category.en ?? "",
      myanmar: category.mm ?? "",
      division: category.division ?? { pali: "", en: "", mm: "" },
      count: items.length || Number(category.count) || 0,
      items,
      definition: category.definition ?? { en: "", mm: "" },
      links: category.links ?? {},
    };
  });

  const lookup = new Map();
  for (const category of categories) {
    for (const key of [
      category.id,
      normalizedLookup(category.paliRoman),
      normalizedLookup(category.myanmar),
      normalizedLookup(category.english),
    ]) {
      if (key != null && !lookup.has(String(key))) {
        lookup.set(String(key), category);
      }
    }
  }

  return {
    guide: {
      source: json?.source ?? "",
      bookTitle: json?.book_title ?? {},
      chapter: json?.chapter ?? {},
      foreignKeyReference: json?.foreign_key_reference ?? {},
      counts: json?.counts ?? {},
      cittaIndex: json?.citta_index ?? {},
      categories,
    },
    lookup,
  };
}

const paccayaCollection = buildConditionalityGuide(
  enrichedPaccayaJson,
  "paccaya_categories",
  "id_paccaya",
);
const kammatthanaCollection = buildConditionalityGuide(
  enrichedKammatthanaJson,
  "kammatthana_categories",
  "id_kammatthana",
);

function lookupConditionalityCategory(lookup, value) {
  if (value == null) return null;
  if (typeof value === "object") {
    return (
      lookupConditionalityCategory(lookup, value.id) ??
      lookupConditionalityCategory(
        lookup,
        value.pali ?? value.pali_roman,
      ) ??
      lookupConditionalityCategory(lookup, value.mm ?? value.myanmar) ??
      null
    );
  }
  return lookup.get(String(value)) ?? null;
}

export function getPaccayaGuideData() {
  return paccayaCollection.guide;
}

export function getPaccayaCategories() {
  return paccayaCollection.guide.categories;
}

export function getPaccayaCategory(value) {
  return lookupConditionalityCategory(paccayaCollection.lookup, value);
}

export function getKammatthanaGuideData() {
  return kammatthanaCollection.guide;
}

export function getKammatthanaCategories() {
  return kammatthanaCollection.guide.categories;
}

export function getKammatthanaCategory(value) {
  return lookupConditionalityCategory(
    kammatthanaCollection.lookup,
    value,
  );
}







