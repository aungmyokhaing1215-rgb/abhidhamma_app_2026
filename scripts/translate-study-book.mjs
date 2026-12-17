import fs from "node:fs";
import path from "node:path";

const BOOKS = {
  narada: {
    id: "narada",
    file: "src/lib/data/study_book/abhidhamma.md",
    pageOffset: 15,
    chapterStarts: [16, 97, 166, 231, 265, 322, 361, 396, 430],
  },
  bodhi: {
    id: "bodhi",
    file: "src/lib/data/study_book/Comprehensive-Manual-of-Abhidhamma.md",
    pageOffset: 27,
    chapterStarts: [50, 103, 141, 176, 212, 261, 291, 319, 356],
  },
};

const args = {};
for (let index = 2; index < process.argv.length; index += 1) {
  const key = process.argv[index];
  if (!key.startsWith("--")) continue;
  const name = key.slice(2);
  if (name === "dry-run" || name === "force") {
    args[name] = true;
    continue;
  }
  const value = process.argv[index + 1];
  if (value && !value.startsWith("--")) {
    args[name] = value;
    index += 1;
  }
}

const bookId = args.book ?? "bodhi";
const book = BOOKS[bookId];
if (!book) {
  console.error(`Unknown book "${bookId}". Use narada or bodhi.`);
  process.exit(1);
}

const from = Number(args.from ?? book.chapterStarts[0]);
const to = Number(args.to ?? from + 9);
const model = args.model ?? process.env.OLLAMA_MODEL ?? "qwen2.5:3b";
const chunkSize = Number(args.chunk ?? 1800);
const temperature = Number(args.temperature ?? 0.1);
const dryRun = Boolean(args["dry-run"]);
const force = Boolean(args.force);
const limit = args.limit ? Number(args.limit) : null;
const ollamaUrl = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";

if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) {
  console.error("Invalid --from/--to page range.");
  process.exit(1);
}

function cleanBookText(text) {
  let output = text.replace(/\r/g, "");
  const replacements = [
    [/â€“/g, "–"],
    [/â€”/g, "—"],
    [/â€˜/g, "‘"],
    [/â€™/g, "’"],
    [/â€œ/g, "“"],
    [/â€/g, "”"],
    [/Ã¯/g, "ṅ"],
    [/ï/g, "ṅ"],
    [/Ã/g, "ā"],
    [/±/g, "ā"],
    [/µ/g, "ṭ"],
    [/º/g, "ṇ"],
    [/½/g, "ṃ"],
    [/Â/g, ""],
  ];
  for (const [pattern, replacement] of replacements) {
    output = output.replace(pattern, replacement);
  }
  return output;
}

function parsePages(raw) {
  const pages = [];
  const marker = /^## Page (\d+)\s*$/gm;
  let match = marker.exec(raw);
  while (match) {
    const pageNumber = Number(match[1]);
    const start = match.index + match[0].length;
    const next = marker.exec(raw);
    const end = next ? next.index : raw.length;
    pages.push({
      number: pageNumber,
      text: cleanBookText(raw.slice(start, end).trim()),
    });
    match = next;
  }
  return pages;
}

function chapterForPage(pageNumber) {
  let chapter = 0;
  book.chapterStarts.forEach((startPage, index) => {
    if (pageNumber >= startPage) chapter = index + 1;
  });
  return chapter;
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function splitIntoChunks(text, maxSize) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const chunks = [];
  let current = "";

  const push = (piece) => {
    if (!current) {
      current = piece;
      return;
    }
    if ((current + "\n\n" + piece).length <= maxSize) {
      current += "\n\n" + piece;
    } else {
      chunks.push(current);
      current = piece;
    }
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxSize) {
      push(paragraph);
      continue;
    }
    const sentences = paragraph.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      if (sentence.length > maxSize) {
        for (let index = 0; index < sentence.length; index += maxSize) {
          push(sentence.slice(index, index + maxSize));
        }
      } else {
        push(sentence);
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

const glossary = JSON.parse(
  fs.readFileSync(
    path.resolve("src/lib/data/study_book/mm/glossary.json"),
    "utf8",
  ),
).entries;

function glossaryForSource(source) {
  const haystack = normalize(source);
  const matches = [];
  for (const entry of glossary) {
    const pali = normalize(entry.pali);
    const en = normalize(entry.en);
    if (
      (pali.length >= 3 && haystack.includes(pali)) ||
      (en.length >= 5 && haystack.includes(en))
    ) {
      matches.push(entry);
    }
    if (matches.length >= 36) break;
  }
  if (matches.length === 0) {
    return glossary.slice(0, 18);
  }
  return matches;
}

function buildPrompt(source, chapterNumber, pageNumber, terms) {
  const glossaryText = terms
    .map(
      (entry) =>
        `- ${entry.pali} | ${entry.en || ""} | ${entry.mm}`,
    )
    .join("\n");

  return [
    "You are a careful Theravāda Abhidhamma translator.",
    "Translate the English/Pali source into accurate, natural Myanmar (Burmese) for students.",
    "Rules:",
    "1. Preserve Pali terms and Pali quotations; do not invent Pali.",
    "2. Use the glossary consistently. On first use, you may put the Myanmar term with the Pali in parentheses.",
    "3. Do not omit sentences, lists, numbers, or examples.",
    "4. Do not add doctrines or explanations that are not in the source.",
    "5. Return only the Myanmar translation, with paragraph breaks. No English commentary.",
    "",
    `Book: ${bookId}; Chapter: ${chapterNumber}; PDF page: ${pageNumber}`,
    "Glossary:",
    glossaryText || "(none)",
    "",
    "Source:",
    source,
    "",
    "Myanmar translation:",
  ].join("\n");
}

async function ollamaTranslate(messages) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15 * 60 * 1000);
  try {
    const response = await fetch(ollamaUrl + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        messages,
        options: {
          temperature,
          num_ctx: 8192,
          num_predict: 4096,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(
        "Ollama HTTP " + response.status + " " + (await response.text()),
      );
    }
    const data = await response.json();
    return String(data?.message?.content ?? "").trim();
  } finally {
    clearTimeout(timeout);
  }
}

function qaTranslation(source, translation) {
  const flags = [];
  if (!translation) flags.push("empty");
  const total = [...translation].length;
  const myanmar = (translation.match(/[\u1000-\u109f]/g) ?? []).length;
  const ratio = total ? myanmar / total : 0;
  if (ratio < 0.25) flags.push("low-myanmar-ratio");
  if (/\b(I cannot|I can't|Sorry|as an AI)\b/i.test(translation)) {
    flags.push("model-refusal");
  }
  const sourceLength = Math.max(1, source.length);
  if (translation.length < sourceLength * 0.25) {
    flags.push("too-short");
  }
  if (translation.length > sourceLength * 4) {
    flags.push("too-long");
  }
  return { ok: flags.length === 0, flags };
}

const sourceText = fs.readFileSync(path.resolve(book.file), "utf8");
const allPages = parsePages(sourceText);
const targetPages = allPages.filter(
  (page) => page.number >= from && page.number <= to,
);

const fullDir = path.resolve("src/lib/data/study_book/mm/full");
fs.mkdirSync(fullDir, { recursive: true });

function existingPageNumbers() {
  const numbers = new Set();
  for (const file of fs.readdirSync(fullDir)) {
    if (!file.endsWith(".json")) continue;
    try {
      const data = JSON.parse(
        fs.readFileSync(path.join(fullDir, file), "utf8"),
      );
      if (data.bookId !== bookId) continue;
      for (const page of data.pages ?? []) {
        if (page?.pdfPage != null) numbers.add(Number(page.pdfPage));
      }
    } catch {
      // Ignore malformed drafts.
    }
  }
  return numbers;
}

const outputPath = path.resolve(
  args.out ??
    path.join(
      "src/lib/data/study_book/mm/full",
      `chapter${chapterForPage(from)}-${bookId}-pages${from}-${to}.json`,
    ),
);

let output = {
  bookId,
  chapterNumber: chapterForPage(from),
  batchId:
    "auto-" +
    bookId +
    "-pages" +
    from +
    "-" +
    to,
  status: "auto-draft",
  model,
  glossary: "src/lib/data/study_book/mm/glossary.json",
  generatedAt: new Date().toISOString(),
  note:
    "AI-assisted Myanmar draft generated by scripts/translate-study-book.mjs. QA flags are included per page.",
  pages: [],
};

if (fs.existsSync(outputPath) && !force) {
  const existing = JSON.parse(fs.readFileSync(outputPath, "utf8"));
  if (Array.isArray(existing.pages)) output = { ...existing, ...output, pages: existing.pages };
}

const done = new Set(output.pages.map((page) => Number(page.pdfPage)));
if (!force) {
  for (const number of existingPageNumbers()) done.add(number);
}

const queue = targetPages
  .filter((page) => force || !done.has(page.number))
  .slice(0, limit ?? undefined);

if (queue.length === 0) {
  console.log("No untranslated pages in this range.");
  process.exit(0);
}

console.log(
  `Using Ollama model ${model}; translating ${queue.length} page(s) from ${bookId} PDF ${from}-${to}.`,
);

if (dryRun) {
  const page = queue[0];
  const chunks = splitIntoChunks(page.text, chunkSize);
  const terms = glossaryForSource(page.text);
  console.log(buildPrompt(chunks[0], chapterForPage(page.number), page.number, terms).slice(0, 4000));
  process.exit(0);
}

try {
  const tags = await fetch(ollamaUrl + "/api/tags").then((response) =>
    response.json(),
  );
  const installed = (tags.models ?? []).some(
    (entry) => entry.name === model || entry.model === model,
  );
  if (!installed) {
    console.error(
      `Model "${model}" is not installed. Run: ollama pull ${model}`,
    );
    process.exit(1);
  }
} catch (error) {
  console.error("Ollama is not reachable at " + ollamaUrl + ". Start it first.");
  process.exit(1);
}

for (const page of queue) {
  const chapterNumber = chapterForPage(page.number);
  const chunks = splitIntoChunks(page.text, chunkSize);
  const terms = glossaryForSource(page.text);
  const translations = [];
  let failed = false;

  for (const chunk of chunks) {
    const prompt = buildPrompt(
      chunk,
      chapterNumber,
      page.number,
      terms,
    );
    let translated = "";
    for (let attempt = 1; attempt <= 3 && !translated; attempt += 1) {
      try {
        translated = await ollamaTranslate([
          {
            role: "system",
            content:
              "You translate Theravāda Abhidhamma texts into Myanmar accurately and consistently.",
          },
          { role: "user", content: prompt },
        ]);
      } catch (error) {
        if (attempt === 3) {
          console.error(
            `Page ${page.number} chunk failed: ${String(error)}`,
          );
          failed = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
    if (failed) break;
    translations.push(translated);
  }

  if (failed) continue;

  const translationMm = translations.join("\n\n").trim();
  const qa = qaTranslation(page.text, translationMm);
  const record = {
    pdfPage: page.number,
    bookPage: page.number - book.pageOffset,
    translationMm,
    qa,
  };
  output.pages.push(record);
  output.pages.sort((a, b) => a.pdfPage - b.pdfPage);
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(
    `page ${page.number} -> ${qa.ok ? "ok" : "needs-review (" + qa.flags.join(",") + ")"} ${translationMm.length} chars`,
  );
}

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
console.log(
  `Wrote ${output.pages.length} page(s) to ${outputPath}. Run npm run translation:qa to audit.`,
);
