import {
  getCetasikas,
  getEnrichedCittas89,
} from "./abhidhammaLoader";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function makeEntry(kind, id, paliRoman, myanmar, english) {
  const terms = [paliRoman, english]
    .map(normalize)
    .filter((term) => term.length >= 4);
  if (!terms.length) return null;

  return {
    key: kind + "-" + id,
    kind,
    id,
    paliRoman: paliRoman ?? "",
    myanmar: myanmar ?? "",
    english: english ?? "",
    terms,
  };
}

const cittaEntries = getEnrichedCittas89()
  .map((item) =>
    makeEntry(
      "citta",
      item.id89,
      item.paliRoman,
      item.myanmar,
      item.english,
    ),
  )
  .filter(Boolean);

const cetasikaEntries = getCetasikas()
  .map((item) =>
    makeEntry(
      "cetasika",
      item.id,
      item.paliRoman,
      item.myanmar,
      item.english,
    ),
  )
  .filter(Boolean);

const glossaryEntries = [...cetasikaEntries, ...cittaEntries];

export function findGlossaryMatches(text, limit = 15) {
  const normalizedText = normalize(text);
  if (!normalizedText) return [];

  const matches = [];
  for (const entry of glossaryEntries) {
    let firstIndex = -1;
    for (const term of entry.terms) {
      const index = normalizedText.indexOf(term);
      if (index !== -1 && (firstIndex === -1 || index < firstIndex)) {
        firstIndex = index;
      }
    }
    if (firstIndex !== -1) {
      matches.push({ entry, index: firstIndex });
    }
  }

  return matches
    .sort((a, b) => a.index - b.index)
    .slice(0, limit)
    .map((match) => match.entry);
}

export function getGlossarySize() {
  return glossaryEntries.length;
}
