import {
  getAllParicchedas,
  getCetasikaGuideData,
  getEnrichedCitta,
  getEnrichedCittas89,
  getExamSummary,
  getKammatthanaGuideData,
  getPakinnakaGuideData,
  getParicchedaByNumber,
  getPaccayaGuideData,
  getRupaGuideData,
  getSamuccayaGuideData,
  getVithiGuideData,
  getVithimuttaGuideData,
} from "./abhidhammaLoader";
import { toMyanmarDigits } from "./content";
import { QUIZ_SCORE_KEY, notifyProgressChange } from "./progress";

const TYPE_META = {
  1: { id: "citta", label: "စိတ်" },
  2: { id: "cetasika", label: "စေတသိက်" },
  3: { id: "terms", label: "ပကိဏ်း" },
  4: { id: "terms", label: "ဝီထိ" },
  5: { id: "terms", label: "ဝီထိမုတ်" },
  6: { id: "rupa", label: "ရုပ်" },
  7: { id: "terms", label: "သမုစ္စည်း" },
  8: { id: "terms", label: "ပစ္စည်း" },
  9: { id: "terms", label: "ကမ္မဋ္ဌာန်း" },
};

const LEAF_KEYS = ["pali_roman", "pali_myanmar", "myanmar", "myanmar_name"];

const chapters = getAllParicchedas();
const exam = getExamSummary();

function isLeafRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const hasLabel = LEAF_KEYS.some(
    (key) => typeof value[key] === "string" && value[key].trim(),
  );
  if (!hasLabel) return false;
  return !Object.values(value).some((entry) => Array.isArray(entry));
}

function collectLeaves(value, output, keyHint = "") {
  if (!value || typeof value !== "object") return;
  if (keyHint && /reference|cunniya/i.test(keyHint)) return;

  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(isLeafRecord)) {
      output.push(...value);
      return;
    }
    for (const entry of value) collectLeaves(entry, output);
    return;
  }

  if (isLeafRecord(value)) {
    output.push(value);
    return;
  }

  for (const [key, entry] of Object.entries(value)) {
    collectLeaves(entry, output, key);
  }
}

const cetasikaGuide = getCetasikaGuideData();
const vithiGuide = getVithiGuideData();
const vithimuttaGuide = getVithimuttaGuideData();
const rupaGuide = getRupaGuideData();
const samuccayaGuide = getSamuccayaGuideData();
const paccayaGuide = getPaccayaGuideData();
const kammatthanaGuide = getKammatthanaGuideData();

function collectCategoryItems(categories, chapter, typeLabel) {
  return categories.flatMap((category) => {
    const categoryEntry = {
      id: "cat-" + chapter.number + "-" + category.id,
      chapterNumber: chapter.number,
      chapterName: chapter.nameMyanmar,
      typeId: "terms",
      typeLabel: "အစု · " + typeLabel,
      myanmar: category.myanmar,
      paliRoman: category.paliRoman,
      paliMyanmar: "",
      summary: category.definition?.mm ?? "",
      contextText:
        (category.division?.mm ?? "") + " " + (category.english ?? ""),
    };

    const itemEntries = (category.items ?? []).map((item, index) => ({
      id:
        "item-" +
        chapter.number +
        "-" +
        category.id +
        "-" +
        index,
      chapterNumber: chapter.number,
      chapterName: chapter.nameMyanmar,
      typeId: "terms",
      typeLabel,
      myanmar: item.mm || item.en || item.pali,
      paliRoman: item.pali,
      paliMyanmar: "",
      summary: category.definition?.mm ?? "",
      contextText: category.myanmar ?? "",
    }));

    return [categoryEntry, ...itemEntries];
  });
}

function buildEnrichedChapterEntries(number, chapter) {
  const base = {
    chapterNumber: number,
    chapterName: chapter.nameMyanmar,
    typeId: "terms",
  };

  if (number === 2) {
    return cetasikaGuide.cetasikas.map((item) => ({
      ...base,
      id: "2-cetasika-" + item.id,
      typeId: "cetasika",
      typeLabel: "စေတသိက်",
      myanmar: item.myanmar,
      paliRoman: item.paliRoman,
      paliMyanmar: item.paliMyanmar,
      summary: item.definition?.mm ?? item.shortDesc?.mm ?? "",
      contextText: [item.category?.mm, item.subgroup?.mm]
        .filter(Boolean)
        .join(" "),
    }));
  }

  if (number === 4) {
    const stageEntries = vithiGuide.stages.map((stage) => ({
      ...base,
      id: "4-vithi-" + stage.stageId,
      typeLabel: "ဝီထိအဆင့်",
      myanmar: stage.myanmar,
      paliRoman: stage.paliRoman,
      paliMyanmar: "",
      summary: stage.definition?.mm ?? "",
      contextText: stage.code + " " + stage.english,
    }));
    const processEntries = vithiGuide.processTypes.map((process) => ({
      ...base,
      id: "4-process-" + process.processId,
      typeLabel: "ဝီထိအမျိုးအစား",
      myanmar: process.myanmar,
      paliRoman: process.paliRoman,
      paliMyanmar: "",
      summary: process.definition?.mm ?? "",
      contextText: process.code + " " + process.sequenceCodes.join(" "),
    }));
    return [...stageEntries, ...processEntries];
  }

  if (number === 5) {
    const functionEntries = vithimuttaGuide.functions.map((item) => ({
      ...base,
      id: "5-vithimutta-fn-" + item.id,
      typeLabel: "ဝီထိမုတ်ကိစ္စ",
      myanmar: item.nameMm,
      paliRoman: item.functionPali,
      paliMyanmar: "",
      summary: item.definition?.mm ?? "",
      contextText: item.nameEn,
    }));
    const cittaEntries = vithimuttaGuide.cittas.map((item) => ({
      ...base,
      id: "5-vithimutta-citta-" + item.vithimuttaId,
      typeLabel: "ဝီထိမုတ်စိတ်",
      myanmar: item.myanmar,
      paliRoman: item.paliRoman,
      paliMyanmar: "",
      summary: item.role?.mm ?? item.definition?.mm ?? "",
      contextText: item.functions.join(" ") + " " + item.english,
    }));
    return [...functionEntries, ...cittaEntries];
  }

  if (number === 6) {
    const originEntries = rupaGuide.origins.map((origin) => ({
      ...base,
      id: "6-origin-" + origin.id,
      typeId: "rupa",
      typeLabel: "ရုပ်ဖြစ်ပေါ်ရာ",
      myanmar: origin.nameMm,
      paliRoman: origin.paliRoman,
      paliMyanmar: "",
      summary: origin.definition?.mm ?? "",
      contextText: origin.nameEn,
    }));
    const typeEntries = rupaGuide.types.map((rupa) => ({
      ...base,
      id: "6-rupa-" + rupa.id,
      typeId: "rupa",
      typeLabel: "ရုပ်",
      myanmar: rupa.nameMm,
      paliRoman: rupa.paliRoman,
      paliMyanmar: "",
      summary: rupa.definition?.mm ?? "",
      contextText:
        rupa.category + " " + rupa.origins.join(" ") + " " + rupa.nameEn,
    }));
    return [...originEntries, ...typeEntries];
  }

  if (number === 7) {
    return collectCategoryItems(
      samuccayaGuide.categories,
      chapter,
      "သမုစ္စည်း",
    );
  }

  if (number === 8) {
    return collectCategoryItems(
      paccayaGuide.categories,
      chapter,
      "ပစ္စည်း",
    );
  }

  if (number === 9) {
    return collectCategoryItems(
      kammatthanaGuide.categories,
      chapter,
      "ကမ္မဋ္ဌာန်း",
    );
  }

  return [];
}

function buildSearchEntries() {
  const entries = [];
  const seen = new Set();

  for (const chapter of chapters) {
    const meta = TYPE_META[chapter.number] ?? {
      id: "terms",
      label: "တရား",
    };

    if (chapter.number === 3) {
      const guide = getPakinnakaGuideData();
      for (const item of guide.items) {
        const myanmar = item.nameMy || item.paliMyanmar;
        const paliRoman = item.paliRoman;
        const paliMyanmar = item.paliMyanmar;
        if (!myanmar && !paliRoman && !paliMyanmar) continue;

        const dedupeKey = [
          chapter.number,
          myanmar,
          paliRoman,
          paliMyanmar,
        ].join("|");
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        entries.push({
          id: "3-pakinnaka-" + item.id,
          chapterNumber: chapter.number,
          chapterName: chapter.nameMyanmar,
          typeId: meta.id,
          typeLabel: "ပကိဏ်းအကျယ်",
          myanmar,
          paliRoman,
          paliMyanmar,
          enriched: null,
          pakinnaka: item,
        });
      }
      continue;
    }

    if ([2, 4, 5, 6, 7, 8, 9].includes(chapter.number)) {
      for (const entry of buildEnrichedChapterEntries(
        chapter.number,
        chapter,
      )) {
        const dedupeKey = [
          chapter.number,
          entry.myanmar,
          entry.paliRoman,
          entry.paliMyanmar,
        ].join("|");
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        entries.push(entry);
      }
      continue;
    }

    const leaves = [];
    collectLeaves(chapter.structured, leaves);
    if (chapter.number === 7) {
      for (const section of chapter.sections) {
        collectLeaves(section.raw?.categories, leaves);
      }
    }

    leaves.forEach((leaf, index) => {
      const myanmar =
        leaf.myanmar || leaf.myanmar_name || leaf.vara_name || "";
      const paliRoman = leaf.pali_roman || "";
      const paliMyanmar = leaf.pali_myanmar || "";
      if (!myanmar && !paliRoman && !paliMyanmar) return;

      const dedupeKey = [
        chapter.number,
        myanmar,
        paliRoman,
        paliMyanmar,
      ].join("|");
      if (seen.has(dedupeKey)) return;
      seen.add(dedupeKey);

      const enriched =
        chapter.number === 1 ? getEnrichedCitta(leaf) : null;

      entries.push({
        id: chapter.number + "-" + index,
        chapterNumber: chapter.number,
        chapterName: chapter.nameMyanmar,
        typeId: meta.id,
        typeLabel: meta.label,
        myanmar,
        paliRoman,
        paliMyanmar,
        enriched,
      });
    });
  }

  return entries;
}

const SEARCH_ENTRIES = buildSearchEntries();

const chapterNames = new Map(
  chapters.map((chapter) => [
    chapter.number,
    "ပရိစ္ဆေဒ " + toMyanmarDigits(chapter.number) + " — " + chapter.nameMyanmar,
  ]),
);

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function fuzzyScore(haystack, needle) {
  const index = haystack.indexOf(needle);
  if (index === 0) return 100;
  if (index > 0) return 60 - Math.min(index, 30);

  let cursor = 0;
  for (const char of needle) {
    const found = haystack.indexOf(char, cursor);
    if (found === -1) return 0;
    cursor = found + 1;
  }
  return 20;
}

function matchesFilter(entry, filter) {
  if (!filter || filter === "all") return true;
  if (filter === "terms") return entry.typeId === "terms";
  return entry.typeId === filter;
}

function enrichedSearchText(enriched) {
  if (!enriched) return "";

  const parts = [
    enriched.definition?.mm,
    enriched.definition?.en,
    enriched.sphere?.mm,
    enriched.sphere?.en,
    enriched.sphere?.pali,
    enriched.group?.mm,
    enriched.group?.en,
    enriched.group?.pali,
    enriched.jati?.mm,
    enriched.jati?.en,
    enriched.jati?.pali,
    enriched.feeling?.mm,
    enriched.feeling?.en,
    enriched.feeling?.pali,
    enriched.association?.mm,
    enriched.association?.en,
    enriched.prompting?.mm,
    enriched.prompting?.en,
  ];

  for (const list of [
    enriched.roots,
    enriched.arammana,
    enriched.bhumi,
  ]) {
    for (const item of list?.items ?? []) {
      parts.push(item.mm, item.pali, item.en);
    }
    parts.push(list?.noteMm, list?.note_mm);
  }

  for (const item of enriched.cetasikas?.items ?? []) {
    parts.push(item.mm, item.pali, item.en);
  }

  return parts.filter(Boolean).join(" ");
}

function pakinnakaSearchText(item) {
  if (!item) return "";
  return [
    item.nameMy,
    item.nameEn,
    item.paliMyanmar,
    item.paliRoman,
    item.meaningMy,
    item.meaningEn,
    item.associatedCittasMy,
    item.associatedCittasEn,
    item.note,
    item.categoryType,
    item.code,
  ]
    .filter(Boolean)
    .join(" ");
}

export function searchTerms(query, filter = "all", limit = 30) {
  const needle = normalize(query);
  if (!needle) return [];

  const tokens = needle.split(" ").filter(Boolean);
  const results = [];

  for (const entry of SEARCH_ENTRIES) {
    if (!matchesFilter(entry, filter)) continue;

    const primary = normalize(
      [
        entry.myanmar,
        entry.paliRoman,
        entry.paliMyanmar,
        enrichedSearchText(entry.enriched),
        pakinnakaSearchText(entry.pakinnaka),
        entry.summary,
        entry.contextText,
      ].join(" "),
    );
    const context = normalize(
      entry.chapterName + " " + entry.typeLabel + " " + entry.chapterNumber,
    );

    if (!tokens.every((token) => primary.includes(token) || context.includes(token))) {
      continue;
    }

    const score =
      Math.max(
        fuzzyScore(normalize(entry.myanmar), needle),
        fuzzyScore(normalize(entry.paliRoman), needle),
        fuzzyScore(normalize(entry.paliMyanmar), needle),
      ) + (entry.myanmar ? 5 : 0);

    results.push({ entry, score });
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((result) => result.entry);
}

export function getFeaturedEntries(limit = 8) {
  const preferred = SEARCH_ENTRIES.filter(
    (entry) => entry.paliRoman && entry.myanmar,
  );
  return preferred.slice(0, limit);
}

export function shuffle(list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function buildFlashcards(count = 12) {
  const pool = SEARCH_ENTRIES.filter(
    (entry) => entry.paliRoman && (entry.myanmar || entry.paliMyanmar),
  );

  return shuffle(pool)
    .slice(0, count)
    .map((entry, index) => ({
      id: "flashcard-" + index + "-" + entry.id,
      front: entry.paliRoman,
      frontMyanmar: entry.paliMyanmar,
      back: entry.myanmar || entry.paliMyanmar,
      definition:
        entry.enriched?.definition?.mm ??
        entry.pakinnaka?.meaningMy ??
        entry.summary ??
        "",
      definitionEn:
        entry.enriched?.definition?.en ??
        entry.pakinnaka?.meaningEn ??
        "",
      chapter: entry.chapterName,
      typeLabel: entry.typeLabel,
      chapterNumber: entry.chapterNumber,
    }));
}

let cachedSrsDeck = null;

export function buildSrsDeck() {
  if (cachedSrsDeck) return cachedSrsDeck;
  const pool = SEARCH_ENTRIES.filter(
    (entry) => entry.paliRoman && (entry.myanmar || entry.paliMyanmar),
  );

  cachedSrsDeck = pool.map((entry) => ({
    id: "srs-" + entry.id,
    front: entry.paliRoman,
    frontMyanmar: entry.paliMyanmar,
    back: entry.myanmar || entry.paliMyanmar,
    definition:
      entry.enriched?.definition?.mm ??
      entry.pakinnaka?.meaningMy ??
      entry.summary ??
      "",
    definitionEn:
      entry.enriched?.definition?.en ??
      entry.pakinnaka?.meaningEn ??
      "",
    chapter: entry.chapterName,
    typeLabel: entry.typeLabel,
    chapterNumber: entry.chapterNumber,
  }));

  return cachedSrsDeck;
}

function atPath(value, path) {
  return path.reduce(
    (current, key) =>
      current && typeof current === "object" ? current[key] : undefined,
    value,
  );
}

function collectNumbers(value, output = []) {
  if (!value || typeof value !== "object") return output;
  for (const entry of Object.values(value)) {
    if (typeof entry === "number") output.push(entry);
    else if (entry && typeof entry === "object") collectNumbers(entry, output);
  }
  return output;
}

const CHAPTER_COUNTS = new Map(
  (exam.chapters ?? []).map((chapter) => [chapter.chapter_number, chapter]),
);

const COUNT_TOTAL_POOL = [
  ...new Set([
    ...(exam.chapters ?? []).flatMap((chapter) =>
      collectNumbers(chapter.core_counts),
    ),
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 19, 20, 21, 24,
    25, 27, 28, 31, 37, 40, 52, 54, 89, 121,
  ]),
];

const COUNT_QUESTIONS = [
  { chapter: 1, path: ["brief_total"], prompt: "စိတ် စုစုပေါင်း (အကျဉ်း) မည်မျှရှိသနည်း?" },
  { chapter: 1, path: ["detailed_total"], prompt: "စိတ် စုစုပေါင်း (အကျယ်) မည်မျှရှိသနည်း?" },
  { chapter: 1, path: ["by_plane", "kamavacara"], prompt: "ကာမာဝစရစိတ် မည်မျှရှိသနည်း?" },
  { chapter: 1, path: ["by_nature_89", "akusala"], prompt: "အကုသိုလ်စိတ် မည်မျှရှိသနည်း?" },
  { chapter: 1, path: ["by_nature_89", "kusala"], prompt: "ကုသိုလ်စိတ် (၈၉ အကျဉ်း) မည်မျှရှိသနည်း?" },
  { chapter: 2, path: ["total_cetasikas"], prompt: "စေတသိက် စုစုပေါင်း မည်မျှရှိသနည်း?" },
  { chapter: 2, path: ["akusala"], prompt: "အကုသိုလ်စေတသိက် မည်မျှရှိသနည်း?" },
  { chapter: 2, path: ["sobhana"], prompt: "သောဘဏစေတသိက် မည်မျှရှိသနည်း?" },
  { chapter: 3, path: ["vedana"], prompt: "ဝေဒနာ မည်မျှပါးရှိသနည်း?" },
  { chapter: 3, path: ["kicca"], prompt: "ကိစ္စ မည်မျှပါးရှိသနည်း?" },
  { chapter: 3, path: ["dvara"], prompt: "ဒွါရ မည်မျှပါးရှိသနည်း?" },
  { chapter: 4, path: ["pancadvara_vithi"], prompt: "ပဉ္စဒွါရဝီထိ မည်မျှမျိုးရှိသနည်း?" },
  { chapter: 5, path: ["bhumi_total"], prompt: "ဘုံ စုစုပေါင်း မည်မျှရှိသနည်း?" },
  { chapter: 5, path: ["patisandhi_cittas"], prompt: "ပဋိသန္ဓေစိတ် မည်မျှပါးရှိသနည်း?" },
  { chapter: 6, path: ["rupa_total"], prompt: "ရုပ် စုစုပေါင်း မည်မျှပါးရှိသနည်း?" },
  { chapter: 6, path: ["kalapa_total"], prompt: "ရုပ်ကလာပ် မည်မျှစည်းရှိသနည်း?" },
  { chapter: 8, path: ["patthana_paccayas"], prompt: "ပဋ္ဌာန်းပစ္စည်း မည်မျှပါးရှိသနည်း?" },
  { chapter: 9, path: ["samatha_kammatthana"], prompt: "သမထကမ္မဋ္ဌာန်း မည်မျှပါးရှိသနည်း?" },
];

function formatNumber(value) {
  return toMyanmarDigits(value);
}

function buildOptions(correct, distractors) {
  const unique = [correct, ...distractors]
    .filter((entry) => entry && entry !== correct)
    .filter((entry, index, list) => list.indexOf(entry) === index);
  const options = [correct, ...unique].slice(0, 4);
  const shuffled = shuffle(options);
  return shuffled.map((text) => ({ text, correct: text === correct }));
}

function nearestDistractors(correct, count = 3) {
  const candidates = COUNT_TOTAL_POOL.filter(
    (value) => value !== correct,
  ).sort(
    (a, b) => Math.abs(a - correct) - Math.abs(b - correct),
  );
  return shuffle(candidates.slice(0, 12))
    .slice(0, count)
    .map(formatNumber);
}

function buildCountQuestions() {
  return COUNT_QUESTIONS.map((question, index) => {
    const chapter = CHAPTER_COUNTS.get(question.chapter);
    const value = atPath(chapter?.core_counts, question.path);
    if (typeof value !== "number") return null;

    const correct = formatNumber(value);
    return {
      id: "count-" + index,
      chapterNumber: question.chapter,
      prompt: question.prompt,
      options: buildOptions(correct, nearestDistractors(value)),
      explanation:
        (chapter?.myanmar_title ?? "") +
        " — မှန်ကန်သော အရေအတွက် " +
        correct +
        " ဖြစ်သည်။",
    };
  }).filter(Boolean);
}

function getCetasikaSets() {
  const chapter2 = getParicchedaByNumber(2);
  const categories = chapter2?.structured?.categories ?? [];
  const sets = [];
  const all = [];

  for (const category of categories) {
    for (const subcategory of category.subcategories ?? []) {
      const items = subcategory.cetasikas ?? [];
      all.push(...items);
      if (items.length >= 2) {
        sets.push({ label: subcategory.myanmar_name, items });
      }
    }
  }

  return { sets, all };
}

function buildCetasikaSetQuestions() {
  const { sets, all } = getCetasikaSets();
  const questions = [];

  for (const set of sets) {
    if (set.items.length < 4) continue;
    const member = set.items[Math.floor(Math.random() * set.items.length)];
    const memberNames = new Set(set.items.map((item) => item.myanmar));
    const distractors = shuffle(
      all.filter((item) => !memberNames.has(item.myanmar)),
    )
      .slice(0, 3)
      .map((item) => item.myanmar);

    const correct = member.myanmar;
    questions.push({
      id: "set-member-" + set.label,
      chapterNumber: 2,
      prompt: set.label + " တွင် ပါဝင်သော စေတသိက်ကို ရွေးပါ။",
      options: buildOptions(correct, distractors),
      explanation:
        correct + " သည် " + set.label + " တွင် ပါဝင်သည်။",
    });
  }

  return questions;
}

function buildCetasikaGroupQuestions() {
  const { sets } = getCetasikaSets();
  const questions = [];

  for (const set of sets) {
    if (set.items.length === 0) continue;
    const member = set.items[Math.floor(Math.random() * set.items.length)];
    if (!member.myanmar) continue;

    const distractors = shuffle(
      sets.filter((entry) => entry.label !== set.label),
    )
      .slice(0, 3)
      .map((entry) => entry.label);

    if (distractors.length < 3) continue;

    questions.push({
      id: "set-group-" + set.label,
      chapterNumber: 2,
      prompt:
        "“" +
        member.myanmar +
        "” သည် မည်သည့် စေတသိက်အစုတွင် ပါဝင်သနည်း?",
      options: buildOptions(set.label, distractors),
      explanation: member.myanmar + " သည် " + set.label + " တွင် ပါဝင်သည်။",
    });
  }

  return questions;
}

function buildCategoryCollectionQuestions() {
  const questionGuides = [
    { guide: samuccayaGuide, id: "samuccaya" },
    { guide: paccayaGuide, id: "paccaya" },
    { guide: kammatthanaGuide, id: "kammatthana" },
  ];
  const questions = [];

  for (const { guide, id } of questionGuides) {
    const chapterNumber = Number(guide.chapter?.number) || null;
    const categories = guide.categories.filter(
      (category) => category.items.length >= 2,
    );
    if (categories.length === 0) continue;

    const allItems = categories.flatMap((category) =>
      category.items.map((item) => ({
        label: item.mm || item.en || item.pali,
        category,
      })),
    );

    for (const category of categories) {
      const members = category.items
        .map((item) => item.mm || item.en || item.pali)
        .filter(Boolean);
      if (members.length < 2) continue;

      const correct = members[Math.floor(Math.random() * members.length)];
      const memberLabels = new Set(members);
      const distractors = shuffle(
        allItems
          .filter((item) => !memberLabels.has(item.label))
          .map((item) => item.label),
      ).slice(0, 3);

      if (distractors.length < 3) continue;

      questions.push({
        id: "category-member-" + id + "-" + category.id,
        chapterNumber,
        prompt:
          category.myanmar + " တွင် ပါဝင်သော တရားကို ရွေးပါ။",
        options: buildOptions(correct, distractors),
        explanation:
          correct + " သည် " + category.myanmar + " တွင် ပါဝင်သည်။",
      });

      const groupDistractors = shuffle(
        categories
          .filter((candidate) => candidate !== category)
          .map((candidate) => candidate.myanmar),
      ).slice(0, 3);

      if (groupDistractors.length === 3) {
        questions.push({
          id: "category-group-" + id + "-" + category.id,
          chapterNumber,
          prompt:
            "“" + correct + "” သည် မည်သည့် အစုတွင် ပါဝင်သနည်း?",
          options: buildOptions(category.myanmar, groupDistractors),
          explanation:
            correct + " သည် " + category.myanmar + " တွင် ပါဝင်သည်။",
        });
      }
    }
  }

  return questions;
}

function buildMeaningQuestions() {
  const pool = SEARCH_ENTRIES.filter(
    (entry) => entry.paliRoman && entry.myanmar,
  );
  const picked = shuffle(pool).slice(0, 6);

  return picked.map((entry, index) => {
    const distractors = shuffle(
      pool.filter(
        (candidate) =>
          candidate.myanmar !== entry.myanmar &&
          candidate.typeId === entry.typeId,
      ),
    )
      .slice(0, 3)
      .map((candidate) => candidate.myanmar);

    return {
      id: "meaning-" + index,
      chapterNumber: entry.chapterNumber,
      prompt:
        "“" + entry.paliRoman + "” ၏ မြန်မာအဓိပ္ပာယ်ကို ရွေးပါ။",
      options: buildOptions(entry.myanmar, distractors),
      explanation:
        entry.paliRoman +
        " — " +
        entry.myanmar +
        " (" +
        chapterNames.get(entry.chapterNumber) +
        ")",
    };
  });
}

function buildEnrichedDefinitionQuestions() {
  const pool = getEnrichedCittas89().filter(
    (entry) => entry.definition?.mm && entry.myanmar,
  );
  const picked = shuffle(pool).slice(0, 4);

  return picked.map((entry, index) => {
    const definition =
      entry.definition.mm.length > 150
        ? entry.definition.mm.slice(0, 150) + "…"
        : entry.definition.mm;
    const distractors = shuffle(
      pool.filter((candidate) => candidate.id89 !== entry.id89),
    )
      .slice(0, 3)
      .map((candidate) => candidate.myanmar);

    return {
      id: "enriched-definition-" + index,
      chapterNumber: 1,
      prompt:
        "အောက်ပါ ဖွင့်ဆိုချက်နှင့် ကိုက်ညီသော စိတ်ကို ရွေးပါ —\n“" +
        definition +
        "”",
      options: buildOptions(entry.myanmar, distractors),
      explanation: entry.myanmar + " — " + entry.definition.mm,
    };
  });
}

function buildChapterQuestions() {
  const pool = SEARCH_ENTRIES.filter(
    (entry) => entry.myanmar || entry.paliMyanmar || entry.paliRoman,
  );
  const picked = shuffle(pool).slice(0, 5);

  return picked.map((entry, index) => {
    const label = entry.myanmar || entry.paliMyanmar || entry.paliRoman;
    const distractors = shuffle(
      chapters
        .filter((chapter) => chapter.number !== entry.chapterNumber)
        .map((chapter) => chapterNames.get(chapter.number)),
    ).slice(0, 3);

    return {
      id: "chapter-" + index,
      chapterNumber: entry.chapterNumber,
      prompt:
        "“" + label + "” သည် မည်သည့် ပရိစ္ဆေဒတွင် ပါဝင်သနည်း?",
      options: buildOptions(chapterNames.get(entry.chapterNumber), distractors),
      explanation:
        label + " သည် " + chapterNames.get(entry.chapterNumber) + " တွင် ပါဝင်သည်။",
    };
  });
}

let cachedQuiz = null;

function topicForQuestion(question) {
  const id = question.id ?? "";
  if (id.startsWith("count-")) return "အရေအတွက်";
  if (id.startsWith("set-member") || id.startsWith("set-group")) {
    return "စေတသိက်အစု";
  }
  if (id.startsWith("meaning-")) return "ပါဠိအနက်";
  if (id.startsWith("enriched-definition")) return "စိတ္တအဓိပ္ပာယ်";
  if (id.startsWith("chapter-")) return "ပရိစ္ဆေဒ";
  if (id.startsWith("category-")) return "အစုအမျိုးအစား";
  return "အခြား";
}

export function buildQuiz(count = 10, chapterNumber = null) {
  if (!cachedQuiz) {
    cachedQuiz = shuffle(
      [
        ...buildCountQuestions(),
        ...buildCetasikaSetQuestions(),
        ...buildCetasikaGroupQuestions(),
        ...buildMeaningQuestions(),
        ...buildEnrichedDefinitionQuestions(),
        ...buildCategoryCollectionQuestions(),
        ...buildChapterQuestions(),
      ].map((question) => ({
        ...question,
        chapterNumber:
          question.chapterNumber != null
            ? Number(question.chapterNumber)
            : null,
        topic: topicForQuestion(question),
      })),
    );
  }

  const filtered =
    chapterNumber == null
      ? cachedQuiz
      : cachedQuiz.filter(
          (question) =>
            Number(question.chapterNumber) === Number(chapterNumber),
        );

  return (filtered.length ? filtered : cachedQuiz).slice(0, count);
}

export function readStudyScore() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { attempted: 0, correct: 0, topics: {}, chapters: {} };
    }
    const raw = window.localStorage.getItem(QUIZ_SCORE_KEY);
    if (!raw) return { attempted: 0, correct: 0, topics: {}, chapters: {} };
    const parsed = JSON.parse(raw);
    return {
      attempted: Number(parsed?.attempted) || 0,
      correct: Number(parsed?.correct) || 0,
      topics:
        parsed?.topics && typeof parsed.topics === "object"
          ? parsed.topics
          : {},
      chapters:
        parsed?.chapters && typeof parsed.chapters === "object"
          ? parsed.chapters
          : {},
    };
  } catch {
    return { attempted: 0, correct: 0, topics: {}, chapters: {} };
  }
}

export function recordStudyAnswer(
  isCorrect,
  topic = "အခြား",
  chapterNumber = null,
) {
  const current = readStudyScore();
  const topics = { ...(current.topics ?? {}) };
  const previousTopic = topics[topic] ?? { attempted: 0, correct: 0 };
  topics[topic] = {
    attempted: previousTopic.attempted + 1,
    correct: previousTopic.correct + (isCorrect ? 1 : 0),
  };

  const chapters = { ...(current.chapters ?? {}) };
  const numericChapter = Number(chapterNumber);
  if (Number.isFinite(numericChapter) && numericChapter > 0) {
    const chapterKey = String(numericChapter);
    const previousChapter = chapters[chapterKey] ?? {
      attempted: 0,
      correct: 0,
    };
    chapters[chapterKey] = {
      attempted: previousChapter.attempted + 1,
      correct: previousChapter.correct + (isCorrect ? 1 : 0),
    };
  }

  const next = {
    attempted: current.attempted + 1,
    correct: current.correct + (isCorrect ? 1 : 0),
    topics,
    chapters,
  };
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(QUIZ_SCORE_KEY, JSON.stringify(next));
      notifyProgressChange();
    }
  } catch {
    return next;
  }
  return next;
}

export function resetStudyScore() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(QUIZ_SCORE_KEY);
      notifyProgressChange();
    }
    return { attempted: 0, correct: 0, topics: {}, chapters: {} };
  } catch {
    return readStudyScore();
  }
}
