import { getPaccayaGuideData } from "../lib/content";
import CategoryCollectionPanel from "./CategoryCollectionPanel";

const guide = getPaccayaGuideData();

const COUNT_LABELS = [
  { key: "paccaya_entries_included", label: "ပစ္စည်းအစု" },
  { key: "paṭiccasamuppāda_links_standard", label: "ပဋိစ္စသမုပ္ပါဒ်" },
  { key: "paṭṭhāna_conditions_standard", label: "ပဋ္ဌာန်း" },
];

export default function PaccayaEnrichedPanel() {
  return (
    <CategoryCollectionPanel
      guide={guide}
      eyebrow="Paccaya Enriched"
      heading="ပစ္စည်းပိုင်း"
      countLabels={COUNT_LABELS}
      detailEyebrow="Paccaya · Enriched"
      detailTitle="ပစ္စည်းတရား အသေးစိတ်"
    />
  );
}
