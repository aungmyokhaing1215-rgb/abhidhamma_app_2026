# SKILLS.MD — Project Skills & Contribution Playbook

> **Project:** Abhidhamma App (React 19 + Vite 8 + Tailwind CSS v4)
> **Audience:** contributors and AI coding assistants working in this repository.
> **Companion docs:** [`project_structure.md`](./project_structure.md), [`README.md`](./README.md)

This document describes the repeatable skills, conventions, and verification steps required to extend the app safely.

---

## 0. Quick Context

| Area | Entry point |
|---|---|
| App shell / routing | `src/App.jsx` |
| Global styles/theme | `src/index.css` |
| Shared modal frame | `src/components/ModalShell.jsx` |
| All data loading | `src/lib/abhidhammaLoader.js` |
| UI constants / Myanmar digits | `src/lib/content.js` |
| Citta rule engine | `src/lib/cittaAnalyzer.js` |
| Search / flashcards / quiz | `src/lib/studyData.js` |
| Progress / localStorage | `src/lib/progress.js` |
| Raw + enriched JSON | `src/lib/data/` |

**Core commands**

```bash
npm run dev      # Vite dev server
npm run lint     # ESLint (JS recommended + React Hooks + React Refresh)
npm run build    # production build
npm run preview  # serve dist
```

> On Windows PowerShell where `npm` is blocked by execution policy, use `npm.cmd run ...`.

---

## 1. Skill: Load and Normalize Abhidhamma Data

### When to use
Any task that adds a chapter, enriched dataset, or a new data-driven view.

### Rules
1. **All imports belong in `src/lib/abhidhammaLoader.js`.** Do not import JSON directly inside visual components.
2. **Never remove or rename existing exports.** Other components depend on:
   - `getMatikaData`
   - `getAllParicchedas`
   - `getParicchedaByNumber`
   - `getExamSummary`
   - `getExamPointsByChapter`
   - enriched citta helpers (`getEnrichedCitta`, `getEnrichedCittas89`, `getEnrichedCittas121`, `getEnrichedCittaCounts`, `getEnrichedSource`)
   - enriched cetasika helpers (`getCetasikaGuideData`, `getCetasikaCounts`, `getCetasikaCategories`, `getCetasikaSubgroups`, `getCetasikas`, `getCetasikaById`)
3. **Normalize, don't duplicate.** Build derived records once at module load and expose getters.
4. **Guard optional fields.** Use optional chaining and empty-array/empty-string fallbacks.
5. **Preserve raw references.** Components like `ChapterExplorer` rely on `chapter.structured` and `section.raw`.

### Legacy chapter schemas
- Chapters 1–6: `metadata`, `full_pali_text_sections`, `structured_*`.
- Chapters 8–9: `section_summaries`, `structured_*_list`.
- Chapter 7: `sections[]` with `categories[] / groups[] / items[]`, no full Pali.
- Chapter 10: exam-oriented summaries and core counts.

### Enriched data
- `001_abhidhamma_cittas_89_121_enriched.json`
  - Has `cittas_89` and `cittas_121`.
  - Normalize to friendly aliases (`id89`, `id121`, `paliRoman`, `myanmar`, `english`, `cetasikas.items`, `arammana`, `bhumi`).
  - Match order in `getEnrichedCitta`: `id_121` → `id_89` → `id` → Pali → Myanmar → English.
- `002_abhidhamma_cetasikas_52_enriched.json`
  - Build category/subgroup trees dynamically from `category.id` and `subgroup.id`.
  - Do not hardcode 52/13/14/25 counts; derive them from loaded records.
- `003_abhidhamma_pakinnaka_enriched.json`
  - Integrated via `getPakinnakaGuideData`, `getPakinnakaSections`, and `getPakinnakaItem`.
  - Powers the chapter-3-only **ပကိဏ်းအကျယ်** Explorer tab, its detail modal, and enriched global-search entries.
  - Match raw chapter-3 items by Pali Myanmar/Roman or names; do not import the JSON directly into components.
- `004_abhidhamma_vithi_enriched.json`
  - Integrated via `getVithiGuideData`, `getVithiStages`, `getVithiProcessTypes`, `getVithiStage`.
  - Powers the chapter-4 **ဝီထိအကျယ်** tab and stage detail modal.
- `005_abhidhamma_vithimut_enriched.json`
  - Integrated via `getVithimuttaGuideData`, `getVithimuttaFunctions`, `getVithimuttaCittas`, `getVithimuttaCitta`.
  - Powers the chapter-5 **ဝီထိမုတ်အကျယ်** tab and its function/citta detail modal.
- `006_abhidhamma_rupa_enriched.json`
  - Integrated via `getRupaGuideData`, `getRupaOrigins`, `getRupaTypes`, `getRupaType`.
  - Powers the chapter-6 **ရုပ်အကျယ်** tab, origin filters, and rūpa detail modal.
- `007_abhidhamma_samuccaya_enriched.json`
  - Integrated via `getSamuccayaGuideData`, `getSamuccayaCategories`, `getSamuccayaCategory`.
  - Powers the chapter-7 **သမုစ္စည်းအကျယ်** tab, division filters, and category detail modal.
  - Category `items` are aligned `{pali[], en[], mm[]}` arrays and must be paired during normalization.
- `008_abhidhamma_paccaya_enriched.json`
  - Integrated via `getPaccayaGuideData`, `getPaccayaCategories`, `getPaccayaCategory`.
  - Powers the chapter-8 **ပစ္စည်းအကျယ်** tab through the shared `CategoryCollectionPanel`.
- `009_abhidhamma_kammatthana_enriched.json`
  - Integrated via `getKammatthanaGuideData`, `getKammatthanaCategories`, `getKammatthanaCategory`.
  - Powers the chapter-9 **ကမ္မဋ္ဌာန်းအကျယ်** tab through the shared `CategoryCollectionPanel`.

### Safe pattern

```js
const normalized = (Array.isArray(json.items) ? json.items : [])
  .map((entry) => ({
    ...entry,
    id: Number(entry.id) || null,
    paliRoman: entry.pali ?? "",
    myanmar: entry.mm ?? "",
  }))
  .filter(Boolean);

export function getItems() {
  return normalized;
}
```

---

## 2. Skill: Add or Extend a Chapter Feature

### Checklist
- [ ] Confirm the JSON shape and file name in `src/lib/data/`.
- [ ] Import it in `abhidhammaLoader.js`.
- [ ] Add or extend a normalizer; keep all previous exports intact.
- [ ] Verify `getAllParicchedas()` still returns 9 chapters with correct counts.
- [ ] Check `ParicchedaRoadmap` counts if new sections/items are added.
- [ ] Check `ChapterExplorer` visual tree for the new shape.
- [ ] Check the Pali Reader tab if the chapter has `full_pali_text_sections`.
- [ ] Run lint + build.

### Chapter 7–9 note
These chapters are term/structure datasets and usually lack full Pali passages. The reader intentionally falls back to summaries or an unavailable notice. Do not fabricate Pali text.

---

## 3. Skill: Build UI in the Existing Dark Navy/Gold Theme

### Visual language
- Deep navy/slate backgrounds: `midnight`, `panel`, `slate-800/900`
- Gold primary actions: `gold-400/500`, `amber-300`, gradient CTA
- Emerald `cetasika`, amber `rupa`, indigo `nibbana` accents
- Glass cards: `glass-card`
- Hero surfaces: `hero-surface`, `hero-grid`
- Myanmar text: always add `myanmar-text`
- Rounded containers: `rounded-xl` / `rounded-2xl` / `rounded-3xl`

### Layout rules
- Responsive grids: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- Card grids use `h-full` and consistent padding.
- Gold category emphasis: `border-l-[3px] border-l-gold-500`
- Keep hover/focus states: `hover:border-gold-500/40`, `focus:outline-none`
- Use `aria-pressed`, `aria-current`, `aria-label` for custom controls.

### Important Tailwind rule
Do **not** build class names from arbitrary JSON values (e.g. `theme.badge_bg`) unless the classes are guaranteed to be statically discoverable. Prefer a static mapping object in the component:

```js
const ACCENTS = {
  akusala: { text: "text-rose-300", border: "border-rose-500/30" },
  sobhana: { text: "text-amber-300", border: "border-amber-400/30" },
};
```

### Myanmar numerals
Use `toMyanmarDigits(value)` from `src/lib/content.js` for counts and chapter numbers.

---

## 4. Skill: Create a Modal

### Rules
1. Reuse `src/components/ModalShell.jsx` (the project keeps modals directly in `src/components/`, not `src/components/modals/`).
2. `ModalShell` already handles:
   - Backdrop click
   - Escape key
   - Top-right × button
   - Scrollable body with `max-h-[92dvh]`
   - `role="dialog"` and labelled title
3. Pass `eyebrow`, `title`, `onClose`, `children`, optional `maxWidth`.
4. Guard against `null` data before rendering fields.

### Modal skeleton

```jsx
import ModalShell from "./ModalShell";

export default function ExampleModal({ item, onClose }) {
  if (!item) return null;

  return (
    <ModalShell eyebrow="Example" title="Detail" onClose={onClose}>
      <p>{item.mm ?? ""}</p>
    </ModalShell>
  );
}
```

### Detail modal content pattern
- Gold tag: `ရွေးချယ်ထားသော အချက်`
- Large Myanmar title
- Pali Myanmar and Pali Roman rows
- Myanmar meaning / English meaning
- Optional enriched sections (definition, four-fold, example, notes)
- Chips/tags for category/subgroup

---

## 5. Skill: Wire a New View or Action

### Views (`src/App.jsx`)
Add a `view` value and render it inside `<main>`:

```jsx
{view === "my-view" ? <MyComponent onBack={openDashboard} /> : null}
```

Clear selections in `openDashboard()` when appropriate.

### Header actions (`src/components/AppHeader.jsx`)
The `actions` array drives pills. Action IDs route in `App.handleAction`:

- `guide` → full `CetasikaGuide` view
- `analyzer` → `CittaAnalyzerModal`
- `conceptmap` → `ConceptMapModal`
- `search` → `StudyToolsModal`
- `daily`, `timer`, `references`, `about` → `UtilityModals`
- Other IDs would need an explicit route.

Pass `activeAction` to `AppHeader` for active pill styling. The guide pill is featured (gold gradient + dark text) and receives a gold ring while active.

### Keyboard shortcut
`Ctrl+K` / `Cmd+K` is handled in `App.jsx` and opens global search. Escape handling lives in `ModalShell`.

---

## 6. Skill: Extend Search, Flashcards, or Quiz

All logic belongs in `src/lib/studyData.js`.

### Search index
- Flatten leaves from every chapter’s `structured` data.
- Skip reference/cunniya objects.
- Deduplicate by chapter + labels.
- Add enriched fields to the searchable text (definition, roots, ārammaṇa, bhūmi, cetasika names).
- Use `normalize()` for diacritic/spacing-insensitive matching.

### Flashcards
- Pick entries with Pali Roman + Myanmar/translation.
- Include enriched definitions when available.
- Keep `id`, `front`, `frontMyanmar`, `back`, `chapter`, `typeLabel`.

### Quiz
- Build multiple question types (counts, set membership, term meaning, chapter mapping, enriched definitions).
- Options must have one correct answer and unique labels.
- Always shuffle options.
- Add `explanation` text.

### Score persistence
- Use `readStudyScore`, `recordStudyAnswer`, `resetStudyScore`.
- `recordStudyAnswer` dispatches the progress event so the dashboard updates.

---

## 7. Skill: Use LocalStorage and Progress Events

### Keys
| Key | Shape |
|---|---|
| `abhidhamma:bookmarked-chapters:v1` | `number[]` |
| `abhidhamma:study-score:v1` | `{ attempted: number, correct: number }` |
| `abhidhamma:meditation-sessions:v1` | `{ id, minutes, completedAt }[]` |

### Event
`abhidhamma:progress-changed` is dispatched by `progress.js` consumers. `App.jsx` listens and refreshes the dashboard progress bar.

### Rules
- Always wrap storage reads/writes in `try/catch`.
- Guard `typeof window === "undefined"` for SSR safety.
- Never store secrets.
- Bookmark granularity is currently **per chapter**, not per Pali section.

### Pattern

```js
import { notifyProgressChange } from "../lib/progress";

function save(value) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
    notifyProgressChange();
  } catch {
    // ignore storage failures
  }
}
```

---

## 8. Skill: Use Enrichment Safely

### Citta enrichment
- Use `getEnrichedCitta(itemOrId)` from `abhidhammaLoader`.
- For chapter-1 visual leaves, the item may carry:
  - `id` for 89-scheme entries
  - `id_121` for detailed lokuttara entries
- Do not enrich every chapter’s generic item by numeric ID: cetasika IDs 1–52 overlap with citta IDs.
- Use `CittaEnrichedDetails` for consistent display; pass `compact` in narrow modal contexts.

### Cetasika enrichment
- Use `getCetasikaGuideData()` / `getCetasikaById(id)`.
- Category/subgroup counts and items are derived; do not duplicate lists in components.
- Detail modal fields are optional; guard with `?.` and fallback strings.

### Pakiṇṇaka enrichment
- Use `getPakinnakaGuideData()` / `getPakinnakaSections()` / `getPakinnakaItem(value)`.
- `PakinnakaEnrichedPanel` is shown only as the chapter-3 “ပကိဏ်းအကျယ်” tab.
- Detail modal is `PakinnakaDetailModal`; summary pills filter sections by `summaryStats[].sectionId`.

---

## 9. Skill: Verify Changes

There is no automated test suite. Minimum verification:

1. `npm run lint`
2. `npm run build`
3. If data or SSR-safe UI changed, run a quick Node + Vite SSR check:

```js
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

const mod = await server.ssrLoadModule("/src/components/YourComponent.jsx");
renderToStaticMarkup(React.createElement(mod.default, { /* props */ }));
await server.close();
```

### What to check
- Counts match the loaded arrays.
- Chapter lookup still returns all 9 chapters.
- Enriched matching works by object/id/Pali where expected.
- Modal fields render without `undefined`.
- No new ESLint errors.
- Build still produces `dist/`.

### Known build warning
The bundle exceeds 500 kB because enriched JSON is statically imported. This is expected; code-splitting is a future improvement, not a current failure.

---

## 10. Common Pitfalls

| Pitfall | Avoid by |
|---|---|
| Importing JSON inside a component | Import in `abhidhammaLoader.js` only |
| Changing/removing existing loader exports | Add new exports; preserve signatures |
| Hardcoding counts | Derive from loaded arrays/categories |
| Using cetasika ID as a citta ID | Check context/chapter; prefer object enrichment |
| Dynamic Tailwind classes from JSON strings | Use static class maps |
| Forgetting `myanmar-text` | Add to all Myanmar-script content |
| Building a new modal from scratch | Reuse `ModalShell` |
| Forgetting progress event | Call `notifyProgressChange()` after localStorage changes |
| Treating chapters 7–9 as full-Pali chapters | Use summaries/fallback reader states |
| Adding to `003_...json` UI without loader support | Add normalized loader helpers first |

---

## 11. Change Checklist

Before finishing any task:

- [ ] Existing views still render.
- [ ] Existing loader exports unchanged.
- [ ] New data normalized with safe fallbacks.
- [ ] Myanmar text uses `myanmar-text`.
- [ ] Modals use `ModalShell`.
- [ ] Mobile layouts checked at 1/2/3-column breakpoints.
- [ ] localStorage keys match existing ones.
- [ ] Progress event sent when storage changes.
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] Documentation updated if architecture/features changed.

---

## 12. File Responsibility Cheat Sheet

| Need to change… | File |
|---|---|
| Dashboard composition / routing | `src/App.jsx` |
| Header actions / mobile menu | `src/components/AppHeader.jsx` |
| Chapter cards / phases | `src/components/ParicchedaRoadmap.jsx` |
| Chapter visual tree / Pali reader | `src/components/ChapterExplorer.jsx` |
| Cetasika guide page | `src/components/CetasikaGuide.jsx` |
| Cetasika detail modal | `src/components/CetasikaDetailModal.jsx` |
| Chapter-3 enriched Pakiṇṇaka panel | `src/components/PakinnakaEnrichedPanel.jsx` |
| Chapter-3 enriched detail modal | `src/components/PakinnakaDetailModal.jsx` |
| Chapter-4 enriched vīthi panel | `src/components/VithiEnrichedPanel.jsx` |
| Chapter-4 stage detail modal | `src/components/VithiStageDetailModal.jsx` |
| Chapter-5 enriched vīthimutta panel | `src/components/VithimuttaEnrichedPanel.jsx` |
| Chapter-5 vīthimutta detail modal | `src/components/VithimuttaDetailModal.jsx` |
| Chapter-6 enriched rūpa panel | `src/components/RupaEnrichedPanel.jsx` |
| Chapter-6 rūpa detail modal | `src/components/RupaDetailModal.jsx` |
| Chapter-7 enriched samuccaya panel | `src/components/SamuccayaEnrichedPanel.jsx` |
| Chapter-7 samuccaya detail modal | `src/components/SamuccayaDetailModal.jsx` |
| Shared category-collection panel | `src/components/CategoryCollectionPanel.jsx` |
| Chapter-8 enriched paccaya panel | `src/components/PaccayaEnrichedPanel.jsx` |
| Chapter-9 enriched kammaṭṭhāna panel | `src/components/KammatthanaEnrichedPanel.jsx` |
| Citta analyzer lab | `src/components/CittaAnalyzerModal.jsx` |
| Enriched citta display | `src/components/CittaEnrichedDetails.jsx` |
| Concept map SVG | `src/components/ConceptMapModal.jsx` |
| Search/flashcards/quiz UI | `src/components/StudyToolsModal.jsx` |
| Study books reader | `src/components/StudyBookView.jsx` |
| Study book Markdown loader | `src/lib/studyBookLoader.js` |
| Study book bookmarks/notes state | `src/lib/studyBookState.js` |
| Study book glossary matching | `src/lib/studyBookGlossary.js` |
| Daily seed/timer/references | `src/components/UtilityModals.jsx` |
| Modal frame/escape/backdrop | `src/components/ModalShell.jsx` |
| Data imports/normalization | `src/lib/abhidhammaLoader.js` |
| Cetasika association rules | `src/lib/cittaAnalyzer.js` |
| Search index/quiz generation | `src/lib/studyData.js` |
| Learn-progress tracking | `src/lib/progress.js` |
| Colors/fonts/utilities | `src/index.css` |
| Static data | `src/lib/data/` |
