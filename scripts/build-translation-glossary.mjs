import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src/lib/data");
const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(root, name), "utf8"));

const CORE_GLOSSARY = [
  ["Citta", "consciousness", "စိတ်"],
  ["Cetasika", "mental factor", "စေတသိက်"],
  ["Rūpa", "matter", "ရုပ်"],
  ["Nibbāna", "Nibbāna", "နိဗ္ဗာန်"],
  ["Khandha", "aggregate", "ခန္ဓာ"],
  ["Āyatana", "base", "အာယတန"],
  ["Dhātu", "element", "ဓာတု"],
  ["Sacca", "truth", "သစ္စာ"],
  ["Magga", "path", "မဂ်"],
  ["Phala", "fruit", "ဖိုလ်"],
  ["Jhāna", "meditative absorption", "ဈာန်"],
  ["Kamma", "kamma", "ကံ"],
  ["Vipāka", "resultant", "ဝိပါက်"],
  ["Kiriya", "functional", "ကိရိယာ"],
  ["Akusala", "unwholesome", "အကုသိုလ်"],
  ["Kusala", "wholesome", "ကုသိုလ်"],
  ["Abyākata", "indeterminate", "အဗျာကတ"],
  ["Lobha", "greed", "လောဘ"],
  ["Dosa", "hatred", "ဒေါသ"],
  ["Moha", "delusion", "မောဟ"],
  ["Alobha", "non-greed", "အလောဘ"],
  ["Adosa", "non-hatred", "အဒေါသ"],
  ["Amoha", "non-delusion", "အမောဟ"],
  ["Somanassa", "joy", "သောမနဿ"],
  ["Domanassa", "displeasure", "ဒေါမနဿ"],
  ["Upekkhā", "equanimity", "ဥပေက္ခာ"],
  ["Sukha", "happiness", "သုခ"],
  ["Dukkha", "suffering", "ဒုက္ခ"],
  ["Paṭisandhi", "rebirth-linking", "ပဋိသန္ဓေ"],
  ["Bhavaṅga", "life-continuum", "ဘဝင်"],
  ["Cuti", "death consciousness", "စုတိ"],
  ["Vīthi", "cognitive process", "ဝီထိ"],
  ["Samādhi", "concentration", "သမာဓိ"],
  ["Paññā", "wisdom", "ပညာ"],
  ["Satipaṭṭhāna", "foundation of mindfulness", "သတိပဋ္ဌာန"],
];

const entries = new Map();

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function add(pali, en, mm, source) {
  if (!pali || !mm) return;
  const key = normalize(pali) + "|" + normalize(en);
  if (!key || entries.has(key)) return;
  entries.set(key, {
    pali: String(pali).trim(),
    en: String(en ?? "").trim(),
    mm: String(mm).trim(),
    source,
  });
}

for (const [pali, en, mm] of CORE_GLOSSARY) {
  add(pali, en, mm, "core");
}

const cittas = read("001_abhidhamma_cittas_89_121_enriched.json");
for (const item of cittas.cittas_89 ?? []) {
  add(item.pali, item.en, item.mm, "cittas");
}

const cetasikas = read("002_abhidhamma_cetasikas_52_enriched.json");
for (const item of cetasikas.cetasikas ?? []) {
  add(item.pali, item.en, item.mm, "cetasikas");
}

const pakinnaka = read("003_abhidhamma_pakinnaka_enriched.json");
for (const section of pakinnaka.sections ?? []) {
  for (const item of section.items ?? []) {
    add(
      item.pali_roman || item.name_en,
      item.name_en,
      item.name_my || item.meaning_my,
      "pakinnaka",
    );
  }
}

const vithi = read("004_abhidhamma_vithi_enriched.json");
for (const item of vithi.vithi_stages ?? []) {
  add(item.pali, item.en, item.mm, "vithi");
}
for (const item of vithi.vithi_process_types ?? []) {
  add(item.pali, item.en, item.mm, "vithi");
}

const vithimutta = read("005_abhidhamma_vithimut_enriched.json");
for (const item of vithimutta.vithimutta_functions ?? []) {
  add(item.function_pali, item.name_en, item.name_mm, "vithimutta");
}
for (const item of vithimutta.vithimutta_cittas ?? []) {
  add(item.pali, item.en, item.mm, "vithimutta");
}

const rupa = read("006_abhidhamma_rupa_enriched.json");
for (const item of rupa.rupa_types_28 ?? []) {
  add(item.pali, item.name_en, item.name_mm, "rupa");
}
for (const item of rupa.rupa_origins ?? []) {
  add(item.pali, item.name_en, item.name_mm, "rupa");
}

const categoryFiles = [
  [
    "007_abhidhamma_samuccaya_enriched.json",
    "samuccaya_categories",
    "samuccaya",
  ],
  [
    "008_abhidhamma_paccaya_enriched.json",
    "paccaya_categories",
    "paccaya",
  ],
  [
    "009_abhidhamma_kammatthana_enriched.json",
    "kammatthana_categories",
    "kammatthana",
  ],
];

for (const [file, key, source] of categoryFiles) {
  const data = read(file);
  for (const category of data[key] ?? []) {
    add(category.pali, category.en, category.mm, source);
    const lists = category.items ?? {};
    const pali = lists.pali ?? [];
    const en = lists.en ?? [];
    const mm = lists.mm ?? [];
    for (let index = 0; index < Math.max(pali.length, mm.length); index += 1) {
      add(pali[index], en[index], mm[index], source);
    }
  }
}

const output = {
  generatedAt: new Date().toISOString(),
  count: entries.size,
  entries: [...entries.values()].sort((a, b) =>
    a.pali.localeCompare(b.pali),
  ),
};

const target = path.resolve(
  "src/lib/data/study_book/mm/glossary.json",
);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(output, null, 2));
console.log(`Wrote ${output.count} glossary entries to ${target}`);
