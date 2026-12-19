import frameworkJson from "./data/abhidhamma_framework.json";
import {
  getCetasikas,
  getEnrichedCittaCounts,
  getKammatthanaGuideData,
  getPaccayaGuideData,
  getRupaTypes,
  getSamuccayaGuideData,
  getVithiGuideData,
  getVithimuttaGuideData,
} from "./abhidhammaLoader";
import { toMyanmarDigits } from "./content";

function sumLinkCittaRefs(categories) {
  let total = 0;
  const unique = new Set();
  for (const category of categories ?? []) {
    const related = category.links?.related_id_89;
    const list = Array.isArray(related)
      ? related
      : related != null
        ? [related]
        : [];
    total += list.length;
    for (const id of list) unique.add(Number(id));
  }
  return { total, unique: unique.size };
}

function buildDataHighlights() {
  const cittaCounts = getEnrichedCittaCounts();
  const cetasikas = getCetasikas();
  const pairTotal = cetasikas.reduce(
    (sum, cetasika) =>
      sum +
      (Array.isArray(cetasika.associatedCittas?.citta_ids_89)
        ? cetasika.associatedCittas.citta_ids_89.length
        : 0),
    0,
  );

  const vithiGuide = getVithiGuideData();
  const vithiCittaRefs = vithiGuide.stages.reduce(
    (sum, stage) =>
      sum + (stage.linkedIds?.citta_id_89?.length ?? 0),
    0,
  );
  const vithiCetasikaRefs = vithiGuide.stages.reduce(
    (sum, stage) =>
      sum + (stage.linkedIds?.cetasika_ids?.length ?? 0),
    0,
  );

  const vithimuttaGuide = getVithimuttaGuideData();
  const vithimuttaCetasikaRefs = vithimuttaGuide.cittas.reduce(
    (sum, citta) => sum + (citta.cetasikaIds?.length ?? 0),
    0,
  );

  const rupaTypes = getRupaTypes();
  const rupaCittaRefs = rupaTypes.reduce(
    (sum, rupa) => sum + rupa.linkedCittaIds89.length,
    0,
  );
  const rupaCetasikaRefs = rupaTypes.reduce(
    (sum, rupa) => sum + rupa.linkedCetasikaIds.length,
    0,
  );
  const rupaVithimuttaRefs = rupaTypes.reduce(
    (sum, rupa) => sum + rupa.linkedVithimuttaIds.length,
    0,
  );

  const samuccaya = getSamuccayaGuideData().categories;
  const samuccayaRefs = sumLinkCittaRefs(samuccaya);
  const paccaya = getPaccayaGuideData().categories;
  const paccayaRefs = sumLinkCittaRefs(paccaya);
  const kammatthana = getKammatthanaGuideData().categories;
  const kammatthanaRefs = sumLinkCittaRefs(kammatthana);

  return {
    citta: [
      "အကျဉ်း " +
        toMyanmarDigits(cittaCounts.cittas_89_total ?? 89) +
        " ပါး",
      "အကျယ် " +
        toMyanmarDigits(cittaCounts.cittas_121_total ?? 121) +
        " ပါး",
    ],
    cittaCetasika: [
      "စိတ် " + toMyanmarDigits(89) + " ပါး",
      "စေတသိက် " + toMyanmarDigits(cetasikas.length) + " ပါး",
      "ယှဉ်ဆက်စပ် " + toMyanmarDigits(pairTotal) + " နေရာ",
    ],
    vithi: [
      "ဝီထိအဆင့် " + toMyanmarDigits(vithiGuide.stages.length),
      "လုပ်ငန်းစဉ် " + toMyanmarDigits(vithiGuide.processTypes.length),
      "စိတ်ဆက်စပ် " + toMyanmarDigits(vithiCittaRefs),
      "စေတသိက်ဆက်စပ် " + toMyanmarDigits(vithiCetasikaRefs),
    ],
    vithimutta: [
      "ဝီထိမုတ်စိတ် " + toMyanmarDigits(vithimuttaGuide.cittas.length),
      "ကိစ္စ " + toMyanmarDigits(vithimuttaGuide.functions.length),
      "စေတသိက်ဆက်စပ် " + toMyanmarDigits(vithimuttaCetasikaRefs),
    ],
    rupa: [
      "ရုပ် " + toMyanmarDigits(rupaTypes.length) + " ပါး",
      "စိတ်ဆက်စပ် " + toMyanmarDigits(rupaCittaRefs),
      "စေတသိက်ဆက်စပ် " + toMyanmarDigits(rupaCetasikaRefs),
      "ဝီထိမုတ်ဆက်စပ် " + toMyanmarDigits(rupaVithimuttaRefs),
    ],
    samuccaya: [
      "အစု " + toMyanmarDigits(samuccaya.length),
      "စိတ်ညွှန်း " + toMyanmarDigits(samuccayaRefs.total),
      "သက်ဆိုင်စိတ် " + toMyanmarDigits(samuccayaRefs.unique) + " ပါး",
    ],
    paccaya: [
      "အစု " + toMyanmarDigits(paccaya.length),
      "စိတ်ညွှန်း " + toMyanmarDigits(paccayaRefs.total),
      "သက်ဆိုင်စိတ် " + toMyanmarDigits(paccayaRefs.unique) + " ပါး",
    ],
    kammatthana: [
      "အစု " + toMyanmarDigits(kammatthana.length),
      "စိတ်ညွှန်း " + toMyanmarDigits(kammatthanaRefs.total),
      "သက်ဆိုင်စိတ် " + toMyanmarDigits(kammatthanaRefs.unique) + " ပါး",
    ],
  };
}

const dataHighlights = buildDataHighlights();

const layers = (frameworkJson.layers ?? []).map((layer) => ({ ...layer }));
const relations = (frameworkJson.relations ?? []).map((relation) => ({
  ...relation,
}));
const relationById = new Map(
  relations.map((relation) => [relation.id, relation]),
);
const layerById = new Map(layers.map((layer) => [layer.id, layer]));

const nodes = (frameworkJson.nodes ?? []).map((node) => ({
  ...node,
  chapters: Array.isArray(node.chapters) ? node.chapters : [],
  keywords: Array.isArray(node.keywords) ? node.keywords : [],
}));
const nodeById = new Map(nodes.map((node) => [node.id, node]));

const edges = (frameworkJson.edges ?? []).map((edge) => ({
  ...edge,
  evidenceChapters: Array.isArray(edge.evidenceChapters)
    ? edge.evidenceChapters
    : [],
  stats: edge.dataLink ? dataHighlights[edge.dataLink] ?? [] : [],
}));

export function getFrameworkData() {
  return {
    version: frameworkJson.version ?? "1.0",
    titleMm: frameworkJson.titleMm ?? "",
    titleEn: frameworkJson.titleEn ?? "",
    subtitleMm: frameworkJson.subtitleMm ?? "",
    layers,
    relations,
    nodes,
    edges,
    dataHighlights,
  };
}

export function getFrameworkLayers() {
  return layers;
}

export function getFrameworkRelations() {
  return relations;
}

export function getFrameworkNodes() {
  return nodes;
}

export function getFrameworkNode(id) {
  return nodeById.get(String(id)) ?? null;
}

export function getFrameworkEdges() {
  return edges;
}

export function getFrameworkLayer(id) {
  return layerById.get(String(id)) ?? null;
}

export function getFrameworkRelation(id) {
  return relationById.get(String(id)) ?? null;
}

export function getRelationsForNode(nodeId) {
  const id = String(nodeId);
  const outgoing = [];
  const incoming = [];
  for (const edge of edges) {
    if (edge.from === id) outgoing.push({ ...edge, direction: "out" });
    if (edge.to === id) incoming.push({ ...edge, direction: "in" });
  }
  return { outgoing, incoming };
}

export function getChapterFramework(chapterNumber) {
  const number = Number(chapterNumber);
  const node = nodeById.get("ch" + number) ?? null;
  if (!node) return null;
  return {
    node,
    relations: getRelationsForNode(node.id),
  };
}
