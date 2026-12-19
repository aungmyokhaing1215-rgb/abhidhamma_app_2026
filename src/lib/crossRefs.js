import {
  getCetasikaById,
  getCetasikas,
  getEnrichedCitta,
  getEnrichedCittas89,
  getRupaTypes,
  getVithiStages,
  getVithimuttaCittas,
  getVithimuttaFunctions,
} from "./abhidhammaLoader";

function normalizeName(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const cittaBy89 = new Map(
  getEnrichedCittas89().map((citta) => [Number(citta.id89), citta]),
);

const cetasikas = getCetasikas();
const vithiStages = getVithiStages();
const rupaTypes = getRupaTypes();
const vithimuttaCittas = getVithimuttaCittas();
const vithimuttaFunctions = getVithimuttaFunctions();

const cetasikaIdByName = new Map();
for (const cetasika of cetasikas) {
  for (const key of [
    normalizeName(cetasika.paliRoman),
    normalizeName(cetasika.paliMyanmar),
    normalizeName(
      String(cetasika.myanmar ?? "").replace(/\([^)]*\)/g, ""),
    ),
  ]) {
    if (key && !cetasikaIdByName.has(key)) {
      cetasikaIdByName.set(key, cetasika.id);
    }
  }
}
for (const [alias, id] of [
  ["panna", 52],
  ["pannindriya", 52],
  ["sammavaca", 47],
  ["sammakammanta", 48],
  ["sammaajiva", 49],
]) {
  if (!cetasikaIdByName.has(alias) && getCetasikaById(id)) {
    cetasikaIdByName.set(alias, id);
  }
}

export function resolveCetasikaId(item) {
  if (item == null) return null;
  if (typeof item === "number" || typeof item === "string") {
    const numeric = Number(item);
    if (Number.isFinite(numeric) && getCetasikaById(numeric)) {
      return numeric;
    }
    const key = normalizeName(item);
    return cetasikaIdByName.get(key) ?? null;
  }
  if (typeof item === "object") {
    if (item.id != null && getCetasikaById(item.id)) {
      return Number(item.id);
    }
    for (const value of [item.pali, item.paliRoman, item.mm, item.myanmar]) {
      const key = normalizeName(value);
      if (key && cetasikaIdByName.has(key)) {
        return cetasikaIdByName.get(key);
      }
    }
  }
  return null;
}

const cittaIdsByCetasika = new Map();
const cetasikaIdsByCitta = new Map();
for (const cetasika of cetasikas) {
  const ids = Array.isArray(cetasika.associatedCittas?.citta_ids_89)
    ? cetasika.associatedCittas.citta_ids_89.map(Number)
    : [];
  cittaIdsByCetasika.set(cetasika.id, ids);
  for (const cittaId of ids) {
    const list = cetasikaIdsByCitta.get(cittaId) ?? [];
    list.push(cetasika.id);
    cetasikaIdsByCitta.set(cittaId, list);
  }
}

function groupBy(entries, keySelector) {
  const map = new Map();
  for (const entry of entries) {
    const keys = keySelector(entry);
    for (const key of keys ?? []) {
      const numeric = Number(key);
      if (!Number.isFinite(numeric)) continue;
      const list = map.get(numeric) ?? [];
      list.push(entry);
      map.set(numeric, list);
    }
  }
  return map;
}

const stagesByCitta = groupBy(vithiStages, (stage) => [
  ...(stage.linkedIds?.citta_id_89 ?? []),
  ...(stage.linkedIds?.citta_id_121 ?? []),
]);
const stagesByCetasika = groupBy(vithiStages, (stage) => [
  ...(stage.linkedIds?.cetasika_ids ?? []),
]);

const rupasByCitta = groupBy(rupaTypes, (rupa) => rupa.linkedCittaIds89);
const rupasByCetasika = groupBy(rupaTypes, (rupa) => rupa.linkedCetasikaIds);

const vithimuttaCittasByCitta = groupBy(vithimuttaCittas, (citta) => [
  ...(citta.id89 != null ? [citta.id89] : []),
  ...(citta.id121 != null ? [citta.id121] : []),
]);
const vithimuttaCittasByCetasika = groupBy(
  vithimuttaCittas,
  (citta) => citta.cetasikaIds,
);

const vithimuttaFunctionsByCitta = groupBy(
  vithimuttaFunctions,
  (fn) => (fn.cittaRefs ?? []).map((ref) => ref.id89),
);
const vithimuttaFunctionsByCetasika = groupBy(
  vithimuttaFunctions,
  (fn) => fn.cetasikaIds,
);

export function getCittaById89(id) {
  if (id == null) return null;
  return cittaBy89.get(Number(id)) ?? getEnrichedCitta(id);
}

export function getCittaIdsForCetasika(cetasikaId) {
  return cittaIdsByCetasika.get(Number(cetasikaId)) ?? [];
}

export function getCittasForCetasika(cetasikaId) {
  return getCittaIdsForCetasika(cetasikaId)
    .map((id) => getCittaById89(id))
    .filter(Boolean);
}

export function getCetasikaIdsForCitta(cittaId89) {
  return cetasikaIdsByCitta.get(Number(cittaId89)) ?? [];
}

export function getVithiStagesForCitta(cittaId89) {
  return stagesByCitta.get(Number(cittaId89)) ?? [];
}

export function getVithiStagesForCetasika(cetasikaId) {
  return stagesByCetasika.get(Number(cetasikaId)) ?? [];
}

export function getRupasForCitta(cittaId89) {
  return rupasByCitta.get(Number(cittaId89)) ?? [];
}

export function getRupasForCetasika(cetasikaId) {
  return rupasByCetasika.get(Number(cetasikaId)) ?? [];
}

export function getVithimuttaForCitta(cittaId89) {
  const id = Number(cittaId89);
  return {
    cittas: vithimuttaCittasByCitta.get(id) ?? [],
    functions: vithimuttaFunctionsByCitta.get(id) ?? [],
  };
}

export function getVithimuttaForCetasika(cetasikaId) {
  const id = Number(cetasikaId);
  return {
    cittas: vithimuttaCittasByCetasika.get(id) ?? [],
    functions: vithimuttaFunctionsByCetasika.get(id) ?? [],
  };
}
