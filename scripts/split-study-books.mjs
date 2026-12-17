import fs from "node:fs";
import path from "node:path";

const BOOKS = [
  {
    id: "narada",
    file: "src/lib/data/study_book/abhidhamma.md",
    title: "A Manual of Abhidhamma",
    chapterStarts: [16, 97, 166, 231, 265, 322, 361, 396, 430],
  },
  {
    id: "bodhi",
    file: "src/lib/data/study_book/Comprehensive-Manual-of-Abhidhamma.md",
    title: "A Comprehensive Manual of Abhidhamma",
    chapterStarts: [50, 103, 141, 176, 212, 261, 291, 319, 356],
  },
];

const CHAPTERS = [
  ["citta", "Consciousness", "စိတ်ပိုင်း"],
  ["cetasika", "Mental Factors", "စေတသိက်ပိုင်း"],
  ["pakinnaka", "Miscellaneous", "ပကိဏ်းပိုင်း"],
  ["vithi", "Cognitive Process", "ဝီထိပိုင်း"],
  ["vithimutta", "Process-Freed", "ဝီထိမုတ်ပိုင်း"],
  ["rupa", "Matter", "ရုပ်ပိုင်း"],
  ["samuccaya", "Categories", "သမုစ္စည်းပိုင်း"],
  ["paccaya", "Conditionality", "ပစ္စည်းပိုင်း"],
  ["kammatthana", "Meditation Subjects", "ကမ္မဋ္ဌာန်းပိုင်း"],
];

function parsePages(raw) {
  const pages = [];
  const marker = /^## Page (\d+)\s*$/gm;
  let match = marker.exec(raw);
  while (match) {
    const pageNumber = Number(match[1]);
    const start = match.index;
    const next = marker.exec(raw);
    const end = next ? next.index : raw.length;
    pages.push({
      number: pageNumber,
      block: raw.slice(start, end).trimEnd(),
    });
    match = next;
  }
  return pages;
}

const outputRoot = path.resolve("src/lib/data/study_book/chapters");
fs.mkdirSync(outputRoot, { recursive: true });

const readme = [];

for (const book of BOOKS) {
  const pages = parsePages(
    fs.readFileSync(path.resolve(book.file), "utf8"),
  );
  const byNumber = new Map(pages.map((page) => [page.number, page]));
  const bookDir = path.join(outputRoot, book.id);
  fs.mkdirSync(bookDir, { recursive: true });

  const firstStart = book.chapterStarts[0];
  const frontPages = pages.filter((page) => page.number < firstStart);
  if (frontPages.length) {
    fs.writeFileSync(
      path.join(bookDir, "00-front-matter.md"),
      [
        "# " + book.title,
        "",
        "Front matter (PDF pages 1-" + (firstStart - 1) + ")",
        "",
        ...frontPages.map((page) => page.block),
        "",
      ].join("\n"),
    );
  }

  readme.push("## " + book.title + " (`" + book.id + "`)");
  readme.push("");
  readme.push("| Chapter | File | English title | Myanmar title | PDF pages |");
  readme.push("|---|---|---|---|---|");

  book.chapterStarts.forEach((startPage, index) => {
    const [slug, english, myanmar] = CHAPTERS[index];
    const endPage =
      book.chapterStarts[index + 1] != null
        ? book.chapterStarts[index + 1] - 1
        : pages[pages.length - 1]?.number ?? startPage;
    const chapterPages = [];
    for (let pageNumber = startPage; pageNumber <= endPage; pageNumber += 1) {
      const page = byNumber.get(pageNumber);
      if (page) chapterPages.push(page);
    }

    const fileName =
      "chapter-" +
      String(index + 1).padStart(2, "0") +
      "-" +
      slug +
      ".md";

    fs.writeFileSync(
      path.join(bookDir, fileName),
      [
        "# " +
          book.title +
          " — Chapter " +
          (index + 1) +
          ": " +
          english,
        "",
        "Myanmar title: " + myanmar,
        "PDF pages: " + startPage + "–" + endPage,
        "",
        ...chapterPages.map((page) => page.block),
        "",
      ].join("\n"),
    );

    readme.push(
      `| ${index + 1} | \`${fileName}\` | ${english} | ${myanmar} | ${startPage}–${endPage} |`,
    );
  });

  readme.push("");
}

readme.unshift(
  "# Study Book Chapter Splits",
  "",
  "Each file preserves the original `## Page N` markers and Pali text.",
  "Translate one file at a time and return the same page markers in the output.",
  "",
  "## Qwen4 translation workflow",
  "",
  "1. Open one `chapter-XX-*.md` file and translate only the English prose into Myanmar.",
  "2. Keep every `## Page N` marker exactly as it is.",
  "3. Keep Pali terms/quotes (do not invent Pali); use the project glossary where possible.",
  "4. Save the translated Markdown to `src/lib/data/study_book/mm/qwen4/<book>/<same-file-name>`.",
  "5. Import it with: `npm run translation:import -- --book bodhi --chapter 1`.",
  "6. Audit with `npm run translation:qa`; the app auto-loads `mm/full/*.json`.",
  "",
  "Suggested prompt:",
  "",
  "```text",
  "Translate this Abhidhamma chapter from English/Pali into accurate, natural Myanmar (Burmese).",
  "Preserve every `## Page N` marker exactly and keep the same page order.",
  "Do not translate or invent Pali; explain Pali terms in Myanmar when needed.",
  "Do not omit lists, tables, numbers, or examples. Return only the translated Markdown.",
  "```",
  "",
);

fs.writeFileSync(
  path.join(outputRoot, "README.md"),
  readme.join("\n") + "\n",
);

console.log("Wrote chapter splits to " + outputRoot);
