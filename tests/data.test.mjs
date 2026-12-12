import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const dataDir = path.join(root, "src", "lib", "data");
const read = (file) =>
  JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));

test("001 enriched cittas: 89 and 121 records are complete", () => {
  const data = read("001_abhidhamma_cittas_89_121_enriched.json");
  assert.equal(data.cittas_89.length, 89);
  assert.equal(data.cittas_121.length, 121);
  assert.equal(
    new Set(data.cittas_89.map((item) => item.id_89)).size,
    89,
  );
});

test("002 enriched cetasikas: 52 items and category counts", () => {
  const data = read("002_abhidhamma_cetasikas_52_enriched.json");
  assert.equal(data.cetasikas.length, 52);

  const counts = new Map();
  for (const item of data.cetasikas) {
    const key = item.category.id;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  assert.equal(counts.get("annasamana"), data.counts.annasamana);
  assert.equal(counts.get("akusala"), data.counts.akusala);
  assert.equal(counts.get("sobhana"), data.counts.sobhana);
});

test("003 pakinnaka: six sections and 43 items", () => {
  const data = read("003_abhidhamma_pakinnaka_enriched.json");
  assert.equal(data.sections.length, 6);
  assert.equal(
    data.sections.reduce(
      (total, section) => total + section.items.length,
      0,
    ),
    43,
  );
});

test("004 vithi: process references point to existing stages", () => {
  const data = read("004_abhidhamma_vithi_enriched.json");
  const stageIds = new Set(
    data.vithi_stages.map((stage) => stage.stage_id),
  );

  assert.equal(stageIds.size, 11);
  assert.equal(data.vithi_process_types.length, 5);

  for (const process of data.vithi_process_types) {
    for (const stageId of process.linked_stage_ids) {
      assert.ok(stageIds.has(stageId), `${stageId} is missing`);
    }
  }
});

test("005 vithimutta: 3 functions and 7 linked cittas", () => {
  const data = read("005_abhidhamma_vithimut_enriched.json");
  assert.equal(data.vithimutta_functions.length, 3);
  assert.equal(data.vithimutta_cittas.length, 7);
});

test("006 rupa: 4 origins and 28 types", () => {
  const data = read("006_abhidhamma_rupa_enriched.json");
  assert.equal(data.rupa_origins.length, 4);
  assert.equal(data.rupa_types_28.length, 28);
});

test("007-009 category collections have aligned item arrays", () => {
  const datasets = [
    ["007_abhidhamma_samuccaya_enriched.json", "samuccaya_categories"],
    ["008_abhidhamma_paccaya_enriched.json", "paccaya_categories"],
    ["009_abhidhamma_kammatthana_enriched.json", "kammatthana_categories"],
  ];

  for (const [file, key] of datasets) {
    const data = read(file);
    assert.ok(data[key].length > 0, `${file} has no categories`);

    for (const category of data[key]) {
      const lengths = Object.values(category.items).map(
        (list) => list.length,
      );
      assert.equal(
        new Set(lengths).size,
        1,
        `${file} category ${category.mm} has mismatched arrays`,
      );
    }
  }
});
