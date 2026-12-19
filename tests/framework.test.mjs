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
const framework = JSON.parse(
  fs.readFileSync(path.join(dataDir, "abhidhamma_framework.json"), "utf8"),
);

test("framework nodes are unique and cover all nine chapters", () => {
  const ids = framework.nodes.map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);

  const chapterNumbers = new Set();
  for (const node of framework.nodes) {
    for (const number of node.chapters ?? []) {
      chapterNumbers.add(Number(number));
    }
  }
  assert.deepEqual(
    [...chapterNumbers].sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
  );

  for (const id of ["citta", "cetasika", "rupa", "nibbana"]) {
    assert.ok(ids.includes(id), `${id} paramattha node is missing`);
  }
  for (let number = 1; number <= 9; number += 1) {
    assert.ok(ids.includes("ch" + number), `ch${number} node is missing`);
  }
});

test("framework edges reference valid nodes and relation types", () => {
  const nodeIds = new Set(framework.nodes.map((node) => node.id));
  const relationIds = new Set(
    framework.relations.map((relation) => relation.id),
  );
  const layerIds = new Set(framework.layers.map((layer) => layer.id));

  for (const node of framework.nodes) {
    assert.ok(layerIds.has(node.layer), `${node.id} has invalid layer`);
  }

  const connected = new Set();
  for (const edge of framework.edges) {
    assert.ok(nodeIds.has(edge.from), `${edge.id} has missing from`);
    assert.ok(nodeIds.has(edge.to), `${edge.id} has missing to`);
    assert.ok(
      relationIds.has(edge.relation),
      `${edge.id} has unknown relation ${edge.relation}`,
    );
    connected.add(edge.from);
    connected.add(edge.to);
  }

  const isolated = framework.nodes
    .map((node) => node.id)
    .filter((id) => !connected.has(id));
  assert.deepEqual(isolated, []);
});

test("every chapter node has at least one framework relation", () => {
  for (let number = 1; number <= 9; number += 1) {
    const id = "ch" + number;
    const hasEdge = framework.edges.some(
      (edge) => edge.from === id || edge.to === id,
    );
    assert.ok(hasEdge, `${id} has no relation edges`);
  }
});
