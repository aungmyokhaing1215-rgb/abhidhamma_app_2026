import matika from "./data/matika.json";

const MYANMAR_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

export const treatise = matika.treatise;
export const studyPhases = matika.study_sequence;
export const paricchedas = matika.paricchedas;

export const paramatthas = [
  {
    id: "citta",
    count: "၈၉ / ၁၂၁",
    title: "စိတ်",
    pali: "Citta",
    glyph: "စ",
    eyebrow: "Paramaṭṭha 01",
    short: "အာရုံကို သိသော တရား",
    description:
      "အာရုံကို သိသော သဘောတရား။ ကုသိုလ်၊ အကုသိုလ်၊ ဝိပါက်၊ ကြိယာ စသည်ဖြင့် စိတ် ၈၉ ပါး (အကျယ် ၁၂၁ ပါး) ရှိသည်။",
    text: "text-gold-400",
    border: "border-gold-500/40",
    hoverBorder: "hover:border-gold-500/50",
    soft: "bg-gold-500/10",
    chip: "border-gold-500/30 bg-gold-500/10 text-gold-300",
    glow: "shadow-[0_0_22px_rgba(250,204,21,0.5)]",
    bar: "accent-bar-gold",
    related: [1, 4, 5],
  },
  {
    id: "cetasika",
    count: "၅၂",
    title: "စေတသိက်",
    pali: "Cetasika",
    glyph: "စေ",
    eyebrow: "Paramaṭṭha 02",
    short: "စိတ်နှင့် ယှဉ်သော တရား",
    description:
      "စိတ်နှင့် အတူတကွ ဖြစ်ပေါ်ပြီး စိတ်ကို အကြောင်းပြုသော တရားများ။ စေတသိက် ၅၂ ပါး ရှိသည်။",
    text: "text-cetasika-soft",
    border: "border-cetasika/40",
    hoverBorder: "hover:border-cetasika/50",
    soft: "bg-cetasika/10",
    chip: "border-cetasika/30 bg-cetasika/10 text-cetasika-soft",
    glow: "shadow-[0_0_22px_rgba(16,185,129,0.5)]",
    bar: "accent-bar-cetasika",
    related: [2, 3, 7],
  },
  {
    id: "rupa",
    count: "၂၈",
    title: "ရုပ်",
    pali: "Rūpa",
    glyph: "ရု",
    eyebrow: "Paramaṭṭha 03",
    short: "ပြောင်းလဲပျက်စီးသော တရား",
    description:
      "ပြောင်းလဲပျက်စီးသော သဘောရှိသည့် ရုပ်တရား။ မဟာဘုတ် ၄ ပါးနှင့် ဥပါဒါရုပ် ၂၄ ပါး၊ စုစုပေါင်း ရုပ် ၂၈ ပါး ရှိသည်။",
    text: "text-rupa-soft",
    border: "border-rupa/40",
    hoverBorder: "hover:border-rupa/50",
    soft: "bg-rupa/10",
    chip: "border-rupa/30 bg-rupa/10 text-rupa-soft",
    glow: "shadow-[0_0_22px_rgba(245,158,11,0.5)]",
    bar: "accent-bar-rupa",
    related: [6],
  },
  {
    id: "nibbana",
    count: "၁",
    title: "နိဗ္ဗာန်",
    pali: "Nibbāna",
    glyph: "နိ",
    eyebrow: "Paramaṭṭha 04",
    short: "ငြိမ်းချမ်းရာ တရား",
    description:
      "အကြောင်းအပေါင်းမှ ငြိမ်းသော၊ သင်္ခါရအားလုံး ချုပ်ငြိမ်းရာ အသင်္ခါတ ပရမတ္ထတရား။",
    text: "text-nibbana-soft",
    border: "border-nibbana/40",
    hoverBorder: "hover:border-nibbana/50",
    soft: "bg-nibbana/10",
    chip: "border-nibbana/30 bg-nibbana/10 text-nibbana-soft",
    glow: "shadow-[0_0_22px_rgba(99,102,241,0.5)]",
    bar: "accent-bar-nibbana",
    related: [6, 9],
  },
];

export const phaseAccents = [
  {
    dot: "bg-gold-400",
    text: "text-gold-300",
    border: "border-gold-500/30",
    soft: "bg-gold-500/10",
    bar: "accent-bar-gold",
  },
  {
    dot: "bg-cetasika",
    text: "text-cetasika-soft",
    border: "border-cetasika/30",
    soft: "bg-cetasika/10",
    bar: "accent-bar-cetasika",
  },
  {
    dot: "bg-nibbana",
    text: "text-nibbana-soft",
    border: "border-nibbana/30",
    soft: "bg-nibbana/10",
    bar: "accent-bar-nibbana",
  },
];

export function toMyanmarDigits(value) {
  return String(value).replace(/\d/g, (digit) => MYANMAR_DIGITS[Number(digit)]);
}

export function findPariccheda(number) {
  return paricchedas.find(
    (item) => item.pariccheda_number === Number(number),
  );
}

export function findParamattha(id) {
  return paramatthas.find((item) => item.id === id);
}

export function getRelatedParicchedas(id) {
  const paramattha = findParamattha(id);
  if (!paramattha) return [];
  return paramattha.related
    .map((number) => findPariccheda(number))
    .filter(Boolean);
}

export {
  getEnrichedCitta,
  getEnrichedCittaCounts,
  getEnrichedCittas89,
  getEnrichedCittas121,
  getEnrichedSource,
  getCetasikaById,
  getCetasikaCategories,
  getCetasikaCounts,
  getCetasikaGuideData,
  getCetasikaSubgroups,
  getCetasikas,
  getPakinnakaGuideData,
  getPakinnakaItem,
  getPakinnakaSections,
  getVithiGuideData,
  getVithiProcessTypes,
  getVithiStage,
  getVithiStages,
  getVithimuttaCitta,
  getVithimuttaCittas,
  getVithimuttaFunctions,
  getVithimuttaGuideData,
  getRupaGuideData,
  getRupaOrigins,
  getRupaType,
  getRupaTypes,
  getSamuccayaCategory,
  getSamuccayaCategories,
  getSamuccayaGuideData,
  getPaccayaCategory,
  getPaccayaCategories,
  getPaccayaGuideData,
  getKammatthanaCategory,
  getKammatthanaCategories,
  getKammatthanaGuideData,
} from "./abhidhammaLoader";

