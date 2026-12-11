import { getKammatthanaGuideData } from "../lib/content";
import CategoryCollectionPanel from "./CategoryCollectionPanel";

const guide = getKammatthanaGuideData();

const COUNT_LABELS = [
  { key: "kammatthana_entries_included", label: "ကမ္မဋ္ဌာန်းအစု" },
  { key: "samatha_subjects_standard", label: "သမထ" },
  { key: "visuddhi_stages_standard", label: "ဝိသုဒ္ဓိ" },
];

export default function KammatthanaEnrichedPanel() {
  return (
    <CategoryCollectionPanel
      guide={guide}
      eyebrow="Kammaṭṭhāna Enriched"
      heading="ကမ္မဋ္ဌာန်းပိုင်း"
      countLabels={COUNT_LABELS}
      detailEyebrow="Kammaṭṭhāna · Enriched"
      detailTitle="ကမ္မဋ္ဌာန်းတရား အသေးစိတ်"
    />
  );
}
