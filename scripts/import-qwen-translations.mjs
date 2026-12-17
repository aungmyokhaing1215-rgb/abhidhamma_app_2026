import fs from "node:fs";
import path from "node:path";

const BOOKS = {
  narada: { pageOffset: 15 },
  bodhi: { pageOffset: 27 },
};

const args = {};
for (let index = 2; index < process.argv.length; index += 1) {
  const key = process.argv[index];
  if (!key.startsWith("--")) continue;
  const name = key.slice(2);
  const value = process.argv[index + 1];
  if (value && !value.startsWith("--")) {
    args[name] = value;
    index += 1;
  }
}

const bookId = args.book ?? "bodhi";
const book = BOOKS[bookId];
if (!book) {
  console.error("Unknown book. Use narada or bodhi.");
  process.exit(1);
}
const chapterNumber = Number(args.chapter ?? 1);
if (!Number.isFinite(chapterNumber)) {
  console.error("Invalid --chapter.");
  process.exit(1);
}

const inputPath = path.resolve(
  args.input ??
    path.join(
      "src/lib/data/study_book/mm/qwen4",
      bookId,
      "chapter-" +
        String(chapterNumber).padStart(2, "0") +
        "-*.md",
    ),
);

function resolveInput() {
  if (!inputPath.includes("*")) return inputPath;
  const dir = path.dirname(inputPath);
  const pattern = path.basename(inputPath).replace(/\./g, "\\.");
  const regex = new RegExp(
    "^" + pattern.replace(/\*/g, ".*") + "$",
  );
  if (!fs.existsSync(dir)) return null;
  const matches = fs
    .readdirSync(dir)
    .filter((file) => regex.test(file))
    .sort();
  return matches.length ? path.join(dir, matches[0]) : null;
}

const resolvedInput = resolveInput();
if (!resolvedInput || !fs.existsSync(resolvedInput)) {
  console.error(
    "Translated Markdown not found. Put it under src/lib/data/study_book/mm/qwen4/" +
      bookId +
      "/ or pass --input.",
  );
  process.exit(1);
}

const raw = fs
  .readFileSync(resolvedInput, "utf8")
  .replace(/^\uFEFF/, "");
const pages = [];
const marker = /^## Page (\d+)\s*$/gm;
let match = marker.exec(raw);
while (match) {
  const pdfPage = Number(match[1]);
  const start = match.index + match[0].length;
  const next = marker.exec(raw);
  const end = next ? next.index : raw.length;
  pages.push({
    pdfPage,
    bookPage: pdfPage - book.pageOffset,
    translationMm: raw.slice(start, end).trim(),
  });
  match = next;
}

if (!pages.length) {
  console.error(
    "No '## Page N' markers found. Keep the original page markers in Qwen output.",
  );
  process.exit(1);
}

for (const page of pages) {
  const text = page.translationMm;
  const myanmar = (text.match(/[\u1000-\u109f]/g) ?? []).length;
  const flags = [];
  if (!text) flags.push("empty");
  if (!text.length || myanmar / text.length < 0.25) {
    flags.push("low-myanmar-ratio");
  }
  if (/\b(I cannot|I can't|Sorry|as an AI)\b/i.test(text)) {
    flags.push("model-refusal");
  }
  page.qa = { ok: flags.length === 0, flags };
}

const minPage = Math.min(...pages.map((page) => page.pdfPage));
const maxPage = Math.max(...pages.map((page) => page.pdfPage));
const outputPath = path.resolve(
  args.out ??
    path.join(
      "src/lib/data/study_book/mm/full",
      `qwen4-${bookId}-chapter${chapterNumber}-pages${minPage}-${maxPage}.json`,
    ),
);

let output = {
  bookId,
  chapterNumber,
  batchId:
    "qwen4-" + bookId + "-chapter" + chapterNumber + "-" + minPage + "-" + maxPage,
  status: "qwen4-draft",
  model: "qwen4",
  generatedAt: new Date().toISOString(),
  source: path.relative(process.cwd(), resolvedInput).replace(/\\/g, "/"),
  note: "Imported from Qwen4 Markdown output. Review QA flags before publishing.",
  pages: [],
};

if (fs.existsSync(outputPath)) {
  const existing = JSON.parse(fs.readFileSync(outputPath, "utf8"));
  output = { ...existing, ...output, pages: existing.pages ?? [] };
}

const byPage = new Map(output.pages.map((page) => [page.pdfPage, page]));
for (const page of pages) byPage.set(page.pdfPage, page);
output.pages = [...byPage.values()].sort(
  (a, b) => a.pdfPage - b.pdfPage,
);
output.chapterNumber = chapterNumber;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

const flagged = pages.filter((page) => !page.qa.ok).length;
console.log(
  `Imported ${pages.length} page(s) from ${resolvedInput} -> ${outputPath}` +
    (flagged ? ` (${flagged} need review)` : ""),
);
console.log("Run npm run translation:qa to audit all drafts.");
