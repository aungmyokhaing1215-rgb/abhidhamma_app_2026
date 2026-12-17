import fs from "node:fs";
import path from "node:path";

const fullDir = path.resolve("src/lib/data/study_book/mm/full");
const strict = process.argv.includes("--strict");
const files = fs.existsSync(fullDir)
  ? fs
      .readdirSync(fullDir)
      .filter((file) => file.endsWith(".json"))
      .sort()
  : [];

const seen = new Map();
const problems = [];
let totalPages = 0;
let cleanPages = 0;

for (const file of files) {
  const fullPath = path.join(fullDir, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (error) {
    problems.push(`${file}: invalid JSON (${String(error)})`);
    continue;
  }

  for (const page of data.pages ?? []) {
    totalPages += 1;
    const key = `${data.bookId}:${page.pdfPage}`;
    if (seen.has(key)) {
      problems.push(
        `${file}: duplicate ${key} (already in ${seen.get(key)})`,
      );
    } else {
      seen.set(key, file);
    }

    const text = String(page.translationMm ?? "");
    const flags = [];
    if (!text.trim()) flags.push("empty");
    const myanmar = (text.match(/[\u1000-\u109f]/g) ?? []).length;
    if (!text.length || myanmar / text.length < 0.25) {
      flags.push("low-myanmar-ratio");
    }
    if (/\b(I cannot|I can't|Sorry|as an AI)\b/i.test(text)) {
      flags.push("model-refusal");
    }
    if (Array.isArray(page.qa?.flags) && page.qa.flags.length) {
      flags.push(...page.qa.flags);
    }
    const unique = [...new Set(flags)];
    if (unique.length) {
      problems.push(
        `${file}: page ${page.pdfPage} -> ${unique.join(", ")}`,
      );
    } else {
      cleanPages += 1;
    }
  }
}

console.log(
  `Translation QA: ${files.length} file(s), ${totalPages} page(s), ${cleanPages} clean, ${problems.length} issue(s).`,
);
for (const problem of problems) {
  console.log(" - " + problem);
}

if (strict && problems.length) process.exitCode = 1;
