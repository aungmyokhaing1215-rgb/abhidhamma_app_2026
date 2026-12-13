import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const bookDir = path.join(root, "src", "lib", "data", "study_book");

function pageCount(text) {
  return (text.match(/^## Page \d+\s*$/gm) ?? []).length;
}

test("study book Markdown exports contain expected page counts", () => {
  const narada = fs.readFileSync(
    path.join(bookDir, "abhidhamma.md"),
    "utf8",
  );
  const bodhi = fs.readFileSync(
    path.join(bookDir, "Comprehensive-Manual-of-Abhidhamma.md"),
    "utf8",
  );

  assert.equal(pageCount(narada), 486);
  assert.equal(pageCount(bodhi), 428);
  assert.match(narada, /A Manual of Abhidhamma/);
  assert.match(bodhi, /A Comprehensive Manual of Abhidhamma/);
});
