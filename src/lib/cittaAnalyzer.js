import { getEnrichedCitta, getParicchedaByNumber } from "./abhidhammaLoader";

const CHAPTER_1 = getParicchedaByNumber(1);
const CHAPTER_2 = getParicchedaByNumber(2);

const CETASIKA_GROUPS = [
  { ids: [1, 2, 3, 4, 5, 6, 7], label: "သဗ္ဗစိတ္တသာဓာရဏ (၇)" },
  { ids: [8, 9, 10, 11, 12, 13], label: "ပကိဏ်း (၆)" },
  { ids: [14, 15, 16, 17], label: "သဗ္ဗာကုသလသာဓာရဏ (၄)" },
  { ids: [18], label: "လောဘ (၁)" },
  { ids: [19], label: "ဒိဋ္ဌိ (၁)" },
  { ids: [20], label: "မာန (၁)" },
  { ids: [21, 22, 23, 24], label: "ဒေါသစတုက် (၄)" },
  { ids: [25, 26], label: "ထိန၊ မိဒ္ဓ (၂)" },
  { ids: [27], label: "ဝိစိကိစ္ဆာ (၁)" },
  { ids: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46], label: "သောဘနသာဓာရဏ (၁၉)" },
  { ids: [47, 48, 49], label: "ဝိရတီ (၃)" },
  { ids: [50, 51], label: "အပ္ပမညာ (၂)" },
  { ids: [52], label: "ပညိန္ဒြေ (၁)" },
];

const OPTIONAL_CETASIKA_GROUPS = [
  { ids: [47, 48, 49], label: "ဝိရတီ (ရွေးချယ်နိုင်)" },
  { ids: [50, 51], label: "အပ္ပမညာ (ရွေးချယ်နိုင်)" },
];

function flattenCetasikas() {
  const catalog = new Map();
  const categories = CHAPTER_2?.structured?.categories ?? [];

  for (const category of categories) {
    for (const subcategory of category.subcategories ?? []) {
      for (const cetasika of subcategory.cetasikas ?? []) {
        catalog.set(cetasika.id, {
          ...cetasika,
          groupLabel: subcategory.myanmar_name,
        });
      }
    }
  }

  return catalog;
}

const cetasikaCatalog = flattenCetasikas();

function flattenCittas() {
  const choices = [];
  const categories = CHAPTER_1?.structured?.categories ?? [];

  for (const category of categories) {
    if (Array.isArray(category.subcategories)) {
      for (const subcategory of category.subcategories) {
        if (Array.isArray(subcategory.groups)) {
          for (const group of subcategory.groups) {
            for (const citta of group.cittas ?? []) {
              choices.push(makeChoice(category, subcategory, group, citta));
            }
          }
        } else {
          for (const citta of subcategory.cittas ?? []) {
            choices.push(makeChoice(category, subcategory, null, citta));
          }
        }
      }
    } else if (category.brief_8) {
      for (const key of Object.keys(category.brief_8)) {
        const list = category.brief_8[key];
        if (!Array.isArray(list)) continue;
        for (const citta of list) {
          choices.push(
            makeChoice(category, null, { group_pali: key }, citta),
          );
        }
      }
    }
  }

  return choices;
}

function makeChoice(category, subcategory, group, citta) {
  return {
    key: String(citta.id),
    citta,
    categoryLabel: category.myanmar_name,
    subcategoryLabel: subcategory?.myanmar_name ?? "",
    groupLabel: group?.group_pali ?? group?.group_myanmar ?? "",
  };
}

const cittaChoices = flattenCittas();
const cittaByKey = new Map(cittaChoices.map((choice) => [choice.key, choice]));

function classify(choice) {
  const text = (choice.citta.pali_roman ?? "").toLowerCase();
  const group = (
    choice.groupLabel +
    " " +
    choice.subcategoryLabel +
    " " +
    choice.categoryLabel
  ).toLowerCase();

  const isKamavacara = choice.categoryLabel.includes("ကာမာဝစရ");
  const isAhetuka = choice.subcategoryLabel.includes("အဟိတ်");
  const isAkusala = choice.subcategoryLabel.includes("အကုသိုလ်");
  const isKamasobhana = choice.subcategoryLabel.includes("ကာမသောဘဏ");
  const isRupavacara = choice.categoryLabel.includes("ရူပါဝစရ");
  const isArupavacara = choice.categoryLabel.includes("အရူပါဝစရ");
  const isLokuttara = choice.categoryLabel.includes("လောကုတ္တရာ");
  const isSobhana =
    isKamasobhana || isRupavacara || isArupavacara || isLokuttara;

  const isLobha = group.includes("lobhamūla");
  const isDosa = group.includes("dosamūla");
  const isMoha = group.includes("mohamūla");
  const isMahakusala = group.includes("mahākusala");
  const isMahavipaka = group.includes("mahāvipāka");
  const isMahakiriya = group.includes("mahākiriya");

  const isPancavinnana =
    /cakkhuviññāṇa|sotaviññāṇa|ghānaviññāṇa|jivhāviññāṇa|kāyaviññāṇa/.test(
      text,
    );
  const isKayavinnana = text.includes("kāyaviññāṇa");
  const isVicikiccha = text.includes("vicikicchā");
  const isSomanassa = text.includes("somanassa");
  const isUpekkha = text.includes("upekkhā");
  const isDomanassa = text.includes("domanassa");
  const isDukkha = text.includes("dukkha");
  const isSukha =
    (!isDukkha && text.includes("sukh")) || isLokuttara;
  const isDitthigata = text.includes("diṭṭhigatasampayutta");
  const isMana = text.includes("diṭṭhigatavippayutta");
  const isSasankharika = text.includes("sasaṅkhārika");
  const isNanasampayutta = text.includes("ñāṇasampayutta");
  const isPancadvaravajjana = text.includes("pañcadvārāvajjana");
  const isManodvaravajjana = text.includes("manodvārāvajjana");
  const isSampaticchana = text.includes("sampaṭicchana");
  const isSantirana = text.includes("santīraṇa");
  const isHasituppada = text.includes("hasituppāda");
  const isMagga = text.includes("maggacitta");
  const isPhala = text.includes("phalacitta");

  let jhana = 0;
  const jhanaMatch = /(paṭhama|dutiya|tatiya|catuttha|pañcama)j*hāna/.exec(
    text,
  );
  if (jhanaMatch) {
    const words = ["paṭhama", "dutiya", "tatiya", "catuttha", "pañcama"];
    jhana = words.indexOf(jhanaMatch[1]) + 1;
  } else if (isArupavacara) {
    jhana = 5;
  } else if (isLokuttara) {
    jhana = 1;
  }

  return {
    text,
    isKamavacara,
    isAhetuka,
    isAkusala,
    isKamasobhana,
    isRupavacara,
    isArupavacara,
    isLokuttara,
    isSobhana,
    isLobha,
    isDosa,
    isMoha,
    isMahakusala,
    isMahavipaka,
    isMahakiriya,
    isPancavinnana,
    isKayavinnana,
    isVicikiccha,
    isSomanassa,
    isUpekkha,
    isDomanassa,
    isDukkha,
    isSukha,
    isDitthigata,
    isMana,
    isSasankharika,
    isNanasampayutta,
    isPancadvaravajjana,
    isManodvaravajjana,
    isSampaticchana,
    isSantirana,
    isHasituppada,
    isMagga,
    isPhala,
    jhana,
  };
}

function vedanaLabel(flags) {
  if (flags.isSomanassa) return "သောမနဿ";
  if (flags.isDomanassa) return "ဒေါမနဿ";
  if (flags.isDukkha) return "ဒုက္ခ";
  if (flags.isSukha) return "သုခ";
  return "ဥပေက္ခာ";
}

function hetuLabel(flags) {
  if (flags.isAhetuka) return "အဟိတ်";
  if (flags.isLobha) return "လောဘ၊ မောဟ (၂)";
  if (flags.isDosa) return "ဒေါသ၊ မောဟ (၂)";
  if (flags.isMoha) return "မောဟ (၁)";
  if (flags.isKamasobhana) {
    return flags.isNanasampayutta
      ? "အလောဘ၊ အဒေါသ၊ အမောဟ (၃)"
      : "အလောဘ၊ အဒေါသ (၂)";
  }
  return "အလောဘ၊ အဒေါသ၊ အမောဟ (၃)";
}

function kiccaLabel(flags) {
  if (flags.isMagga) return "မဂ္ဂကိစ္စ";
  if (flags.isPhala) return "ဖလကိစ္စ";
  if (flags.isPancadvaravajjana || flags.isManodvaravajjana) {
    return "အာဝဇ္ဇနကိစ္စ";
  }
  if (flags.isPancavinnana) {
    if (flags.text.includes("cakkhuviññāṇa")) return "ဒဿနကိစ္စ";
    if (flags.text.includes("sotaviññāṇa")) return "သဝနကိစ္စ";
    if (flags.text.includes("ghānaviññāṇa")) return "ဃာယနကိစ္စ";
    if (flags.text.includes("jivhāviññāṇa")) return "သာယနကိစ္စ";
    return "ဖုသနကိစ္စ";
  }
  if (flags.isSampaticchana) return "သမ္ပဋိစ္ဆိုင်းကိစ္စ";
  if (flags.isSantirana) return "သန္တီရဏကိစ္စ";
  if (flags.isHasituppada) return "ဇောကိစ္စ";
  if (flags.isAkusala || flags.isMahakusala || flags.isMahakiriya) {
    return "ဇောကိစ္စ";
  }
  if (flags.isRupavacara || flags.isArupavacara) {
    return flags.text.includes("vipāka")
      ? "ပဋိသန္ဓိ / ဘဝင် / စုတိ / ဒွါရဝိမုတ်"
      : "ဇောကိစ္စ";
  }
  if (flags.isLokuttara) return "ဇောကိစ္စ";
  return "ပဋိသန္ဓိ / ဘဝင် / စုတိ / တဒါရုံ ကိစ္စ";
}

function dvaraLabel(flags) {
  if (flags.text.includes("cakkhuviññāṇa")) return "စက္ခုဒွါရ";
  if (flags.text.includes("sotaviññāṇa")) return "သောတဒွါရ";
  if (flags.text.includes("ghānaviññāṇa")) return "ဃာနဒွါရ";
  if (flags.text.includes("jivhāviññāṇa")) return "ဇိဝှါဒွါရ";
  if (flags.text.includes("kāyaviññāṇa")) return "ကာယဒွါရ";
  if (flags.isPancadvaravajjana) return "ပဉ္စဒွါရ (အာဝဇ္ဇန)";
  return "မနောဒွါရ";
}

function buildGroups(ids, optional = false) {
  const source = optional ? OPTIONAL_CETASIKA_GROUPS : CETASIKA_GROUPS;

  return source
    .map((group) => ({
      label: group.label,
      items: group.ids
        .filter((id) => ids.has(id))
        .map((id) => cetasikaCatalog.get(id))
        .filter(Boolean),
    }))
    .filter((group) => group.items.length > 0);
}

function analyzeChoices(choice) {
  const flags = classify(choice);
  const definite = new Set([1, 2, 3, 4, 5, 6, 7]);

  const hasVitakka =
    (flags.isKamavacara && !flags.isPancavinnana) ||
    (flags.isRupavacara && flags.jhana === 1) ||
    flags.isLokuttara;
  const hasVicara =
    (flags.isKamavacara && !flags.isPancavinnana) ||
    (flags.isRupavacara && flags.jhana <= 2) ||
    flags.isLokuttara;

  if (hasVitakka) definite.add(8);
  if (hasVicara) definite.add(9);
  if (!flags.isPancavinnana && !flags.isVicikiccha) definite.add(10);
  if (
    !flags.isPancadvaravajjana &&
    !flags.isPancavinnana &&
    !flags.isSampaticchana &&
    !flags.isSantirana
  ) {
    definite.add(11);
  }
  if (
    (flags.isSomanassa && !flags.isKayavinnana) ||
    flags.isLokuttara ||
    (flags.isRupavacara && flags.jhana > 0 && flags.jhana < 4)
  ) {
    definite.add(12);
  }
  if (!flags.isAhetuka && !flags.isMoha) definite.add(13);

  if (flags.isAkusala) {
    definite.add(14);
    definite.add(15);
    definite.add(16);
    definite.add(17);
  }
  if (flags.isLobha) definite.add(18);
  if (flags.isDitthigata) definite.add(19);
  if (flags.isMana) definite.add(20);
  if (flags.isDosa) {
    definite.add(21);
    definite.add(22);
    definite.add(23);
    definite.add(24);
  }
  if (flags.isSasankharika && flags.isAkusala) {
    definite.add(25);
    definite.add(26);
  }
  if (flags.isVicikiccha) definite.add(27);

  if (flags.isSobhana) {
    for (let id = 28; id <= 46; id += 1) definite.add(id);
  }
  const hasPanna =
    (flags.isKamasobhana && flags.isNanasampayutta) ||
    flags.isRupavacara ||
    flags.isArupavacara ||
    flags.isLokuttara;
  if (hasPanna) definite.add(52);

  const optional = new Set();
  const viratiOptional = flags.isKamasobhana && flags.isMahakusala;
  const appamannaOptional =
    (flags.isRupavacara && flags.jhana > 0 && flags.jhana < 5) ||
    (flags.isKamasobhana && (flags.isMahakusala || flags.isMahakiriya));

  if (viratiOptional) {
    optional.add(47);
    optional.add(48);
    optional.add(49);
  }
  if (flags.isLokuttara) {
    definite.add(47);
    definite.add(48);
    definite.add(49);
  }
  if (appamannaOptional) {
    optional.add(50);
    optional.add(51);
  }

  const total = definite.size;

  return {
    choice,
    flags,
    enriched: getEnrichedCitta(choice.citta),
    properties: [
      { label: "ဝေဒနာ", value: vedanaLabel(flags) },
      { label: "ဟိတ်", value: hetuLabel(flags) },
      { label: "ကိစ္စ", value: kiccaLabel(flags) },
      { label: "ဒွါရ", value: dvaraLabel(flags) },
    ],
    groups: buildGroups(definite),
    optionalGroups: buildGroups(optional, true),
    total,
    optionalTotal: optional.size,
  };
}

export function getCittaChoices() {
  return cittaChoices;
}

export function analyzeCitta(key) {
  const choice = cittaByKey.get(String(key));
  if (!choice) return null;
  return analyzeChoices(choice);
}
