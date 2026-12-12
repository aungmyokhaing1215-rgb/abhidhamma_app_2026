import fs from "node:fs";
import path from "node:path";

const dataDir = path.resolve("src/lib/data");
const read = (file) =>
  JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));

const warnings = [];
const report = (label, value) => {
  console.log(`${label}: ${value}`);
};
const warn = (message) => warnings.push(message);

const cittas = read("001_abhidhamma_cittas_89_121_enriched.json");
if (cittas.cittas_89?.length !== cittas.counts?.cittas_89_total) {
  warn("001: cittas_89 length does not match counts");
}
if (cittas.cittas_121?.length !== cittas.counts?.cittas_121_total) {
  warn("001: cittas_121 length does not match counts");
}
const id89 = new Set((cittas.cittas_89 ?? []).map((item) => item.id_89));
const id121 = new Set((cittas.cittas_121 ?? []).map((item) => item.id_121));
report("001 cittas", `${id89.size} / ${id121.size}`);

const cetasikas = read("002_abhidhamma_cetasikas_52_enriched.json");
if (cetasikas.cetasikas?.length !== 52) warn("002: expected 52 cetasikas");
const cetasikaIds = new Set((cetasikas.cetasikas ?? []).map((item) => item.id));
const categorySums = new Map();
for (const item of cetasikas.cetasikas ?? []) {
  const key = item.category?.id;
  categorySums.set(key, (categorySums.get(key) ?? 0) + 1);
}
for (const category of cetasikas.categories ?? []) {
  if (!category.subgroups) continue;
  const actual = categorySums.get(category.id) ?? 0;
  if (actual !== category.count) {
    warn(`002: ${category.id} count ${category.count} != ${actual}`);
  }
}
report("002 cetasikas", `${cetasikaIds.size} IDs`);

const pakinnaka = read("003_abhidhamma_pakinnaka_enriched.json");
const pakinnakaItems = (pakinnaka.sections ?? []).reduce(
  (total, section) => total + (section.items?.length ?? 0),
  0,
);
report("003 pakinnaka", `${pakinnaka.sections?.length ?? 0} sections / ${pakinnakaItems} items`);
for (const stat of pakinnaka.summary_stats ?? []) {
  const index = pakinnaka.summary_stats.indexOf(stat);
  const section = pakinnaka.sections?.[index];
  if (section && section.items?.length !== stat.count) {
    warn(
      `003: ${stat.key} count ${stat.count} != items ${section.items.length}`,
    );
  }
}

const vithi = read("004_abhidhamma_vithi_enriched.json");
const stageIds = new Set((vithi.vithi_stages ?? []).map((stage) => stage.stage_id));
for (const process of vithi.vithi_process_types ?? []) {
  for (const stageId of process.linked_stage_ids ?? []) {
    if (!stageIds.has(stageId)) {
      warn(`004: ${process.vithi_id} references missing ${stageId}`);
    }
  }
}
report("004 vithi", `${stageIds.size} stages / ${vithi.vithi_process_types?.length ?? 0} processes`);

const vithimutta = read("005_abhidhamma_vithimut_enriched.json");
const vithimuttaCittas = new Set(
  (vithimutta.vithimutta_cittas ?? []).map((item) => item.id_89),
);
for (const item of vithimutta.vithimutta_cittas ?? []) {
  if (!id89.has(item.id_89)) warn(`005: missing id_89 ${item.id_89} in 001`);
}
report("005 vithimutta", `${vithimutta.vithimutta_functions?.length ?? 0} functions / ${vithimuttaCittas.size} cittas`);

const rupa = read("006_abhidhamma_rupa_enriched.json");
if (rupa.rupa_types_28?.length !== 28) warn("006: expected 28 rupas");
for (const item of rupa.rupa_types_28 ?? []) {
  for (const id of item.linked_citta_ids_89 ?? []) {
    if (!id89.has(id)) warn(`006: ${item.id} references missing citta ${id}`);
  }
}
report("006 rupa", `${rupa.rupa_origins?.length ?? 0} origins / ${rupa.rupa_types_28?.length ?? 0} rupas`);

for (const [file, key, label] of [
  ["007_abhidhamma_samuccaya_enriched.json", "samuccaya_categories", "007"],
  ["008_abhidhamma_paccaya_enriched.json", "paccaya_categories", "008"],
  ["009_abhidhamma_kammatthana_enriched.json", "kammatthana_categories", "009"],
]) {
  const data = read(file);
  const categories = data[key] ?? [];
  const itemCount = categories.reduce(
    (total, category) =>
      total + Math.max(...(category.items ? Object.values(category.items).map((list) => list.length) : [0])),
    0,
  );
  for (const category of categories) {
    const lengths = Object.values(category.items ?? {}).map((list) => list.length);
    if (new Set(lengths).size > 1) {
      warn(`${label}: category ${category.id_samuccaya ?? category.id_paccaya ?? category.id_kammatthana} has mismatched item arrays`);
    }
  }
  report(label, `${categories.length} categories / ${itemCount} aligned items`);
}

const exam = read("10_abhidhamma_9_chapters_exam_summary.json");
report("exam chapters", `${exam.chapters?.length ?? 0}`);

if (warnings.length) {
  console.log("\nWarnings:");
  for (const warning of warnings) console.log(" - " + warning);
  process.exitCode = 1;
} else {
  console.log("\nAll data checks passed.");
}
