# Abhidhamma App — Project Structure

> **Stack:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), plain JavaScript/JSX (no TypeScript).
> **Purpose:** An interactive Theravāda Abhidhamma study guide covering Paramattha 4, the 9 Paricchedas, 52 Cetasikas, 89/121 Cittas, Pali reading, search, flashcards, quizzes, and meditation/study utilities.

---

## 1. Root Files

```text
Abhiddhama_App/
├─ index.html                  Vite HTML entry; mounts #root and loads /src/main.jsx
├─ package.json                Scripts and dependencies
├─ package-lock.json           npm lockfile
├─ vite.config.js              React + Tailwind v4 Vite plugins
├─ eslint.config.js            ESLint flat config (JS recommended, React Hooks, React Refresh)
├─ README.md                   Original/short project notes
├─ project_structure.md        This document
├─ .gitignore
├─ Abhiddhama_App.zip          Archived copy (not used by the app)
├─ prompt/
│  └─ prompt.txt               Original product/design requirements
├─ public/
│  ├─ favicon.svg              Browser favicon
│  └─ icons.svg                Vite starter sprite (not used by the current UI)
└─ src/
   ├─ main.jsx                 React root; imports src/index.css and App.jsx
   ├─ App.jsx                  Application shell, view routing, modal routing, progress state
   ├─ index.css                Tailwind v4 theme, base styles, utilities, fonts, animations
   ├─ App.css                  Legacy Vite starter stylesheet; not imported by the current app
   └─ assets/                  Static images retained from setup (hero.png, logos, starter SVGs)
```

### npm scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `vite` | Local development server |
| `build` | `vite build` | Production build to `dist/` |
| `lint` | `eslint .` | Lint all JS/JSX |
| `preview` | `vite preview` | Serve the production build locally |
| `test` | `node --test tests` | Automated data-integrity tests |
| `validate:data` | `node scripts/validate-data.mjs` | Full enriched-data/cross-reference validation |

---

## 2. Source Tree

```text
src/
├─ main.jsx
├─ App.jsx
├─ index.css
├─ App.css                       (legacy, unused)
├─ assets/
│  ├─ hero.png
│  ├─ logo_1.jpeg
│  ├─ logo_2.jpeg
│  ├─ react.svg
│  └─ vite.svg
├─ components/
│  ├─ AppHeader.jsx
│  ├─ HeroBanner.jsx
│  ├─ ConceptMapBanner.jsx
│  ├─ ParicchedaRoadmap.jsx
│  ├─ ChapterExplorer.jsx
│  ├─ CetasikaGuide.jsx
│  ├─ CetasikaDetailModal.jsx
│  ├─ PakinnakaEnrichedPanel.jsx
│  ├─ PakinnakaDetailModal.jsx
│  ├─ VithiEnrichedPanel.jsx
│  ├─ VithiStageDetailModal.jsx
│  ├─ VithimuttaEnrichedPanel.jsx
│  ├─ VithimuttaDetailModal.jsx
│  ├─ RupaEnrichedPanel.jsx
│  ├─ RupaDetailModal.jsx
│  ├─ SamuccayaEnrichedPanel.jsx
│  ├─ SamuccayaDetailModal.jsx
│  ├─ CategoryCollectionPanel.jsx
│  ├─ PaccayaEnrichedPanel.jsx
│  ├─ KammatthanaEnrichedPanel.jsx
│  ├─ CittaAnalyzerModal.jsx
│  ├─ CittaEnrichedDetails.jsx
│  ├─ ConceptMapModal.jsx
│  ├─ StudyToolsModal.jsx
│  ├─ StudyBookView.jsx
│  ├─ UtilityModals.jsx
│  ├─ ModalShell.jsx
│  └─ Icons.jsx
└─ lib/
   ├─ abhidhammaLoader.js
   ├─ content.js
   ├─ cittaAnalyzer.js
   ├─ studyData.js
   ├─ studyBookLoader.js
   ├─ studyBookState.js
   ├─ studyBookGlossary.js
   ├─ progress.js
   └─ data/
      ├─ matika.json
      ├─ 1_citta_pariccheda_full_pali-v3.json
      ├─ 2_cetasika_pariccheda_full_pali.json
      ├─ 3_pakinnaka_pariccheda_full_pali.json
      ├─ 4_vithi_pariccheda_full_pali.json
      ├─ 5_vithimutta_pariccheda_full_pali.json
      ├─ 6_rupa_pariccheda_full_pali.json
      ├─ 7_samuccaya_pali_terms_data.json
      ├─ 8_paccaya_pariccheda_structured.json
      ├─ 9_kammatthana_pariccheda_structured.json
      ├─ 10_abhidhamma_9_chapters_exam_summary.json
      ├─ 001_abhidhamma_cittas_89_121_enriched.json
      ├─ 002_abhidhamma_cetasikas_52_enriched.json
      ├─ 003_abhidhamma_pakinnaka_enriched.json
      ├─ 004_abhidhamma_vithi_enriched.json
      ├─ 005_abhidhamma_vithimut_enriched.json
      ├─ 006_abhidhamma_rupa_enriched.json
      ├─ 007_abhidhamma_samuccaya_enriched.json
      ├─ 008_abhidhamma_paccaya_enriched.json
      ├─ 009_abhidhamma_kammatthana_enriched.json
      └─ study_book/
         ├─ abhidhamma.md
         └─ Comprehensive-Manual-of-Abhidhamma.md
```

> **Convention note:** The project keeps all modal components directly under `src/components/` rather than a separate `src/components/modals/` directory. `ModalShell.jsx` is the shared modal primitive.

---

## 3. Application Shell — `src/App.jsx`

`App.jsx` owns top-level navigation and modal state.

### View routing

| `view` value | Rendered UI |
|---|---|
| `dashboard` | Hero banner, Concept Map banner, learning progress, Pariccheda roadmap |
| `chapter` | `ChapterExplorer` for the selected Pariccheda |
| `cetasika-guide` | Full `CetasikaGuide` page |
| `study-books` | Lazy-loaded `StudyBookView` reader |
| `paramattha` | Placeholder detail view for a selected Paramattha |

Navigation helpers:

- `openDashboard()` — returns to dashboard and clears selections.
- `openPariccheda(number)` — opens a chapter.
- `openParamattha(id)` — opens the Paramattha placeholder.
- `handleAction(id)` — opens a guide view or modal based on the header action.

### Modal routing via `activeAction`

| Action ID | UI |
|---|---|
| `analyzer` | `CittaAnalyzerModal` |
| `conceptmap` | `ConceptMapModal` |
| `search` | `StudyToolsModal` (Search tab) |
| `daily`, `timer`, `references`, `about` | `UtilityModals` with matching mode |
| `guide` | Not a modal; opens `cetasika-guide` view |
| `studybook` | Not a modal; opens lazy `study-books` view |

`Ctrl+K` / `Cmd+K` opens global search. `Escape`, backdrop click, and the × button close modals through `ModalShell`.

### Header integration

`AppHeader` receives `activeAction` so the active action pill is highlighted. The featured **Citta & Cetasika Guide** pill uses the gold/amber gradient with dark text and gains a gold ring when the guide view is active.

---

## 4. Components — `src/components/`

### Layout and dashboard

| File | Responsibility |
|---|---|
| `AppHeader.jsx` | Sticky header, Dharmachakra mark, subtitle, action pills, mobile collapsible action menu, active-action styling. |
| `HeroBanner.jsx` | Hero title, introductory copy, 4 clickable Paramattha cards (Citta, Cetasika, Rūpa, Nibbāna). |
| `ConceptMapBanner.jsx` | Wide glass banner that opens `ConceptMapModal`. |
| `ParicchedaRoadmap.jsx` | 3 phase filters + 9 Pariccheda cards; selects a chapter. |
| `Icons.jsx` | Shared SVG icons: Dharmachakra, Mandala, Concept Map, Search, Close, Arrow Right, Play/Pause/Reset, Lotus. |

### Chapter learning

| File | Responsibility |
|---|---|
| `ChapterExplorer.jsx` | Chapter header, previous/next navigation, Visual Breakdown tab, Pali Reader tab, and a chapter-3-only enriched Pakiṇṇaka tab. Renders structured category trees, chapter-1 brief/detailed toggle, item detail modal, Roman toggle, font sizing, and chapter bookmarks. |

### Enriched Citta/Cetasika guide

| File | Responsibility |
|---|---|
| `CetasikaGuide.jsx` | Full Citta & Cetasika Guide view. Dynamic 52/13/14/25 summary pills, category/subcategory containers with gold left borders, responsive 3-column cetasika card grid, card click opens detail modal. |
| `CetasikaDetailModal.jsx` | Cetasika detail modal built on `ModalShell`: Myanmar title, Pali Myanmar/Roman, meanings, short description, definition, four-fold analysis, everyday example, category/subgroup, associated-citta counts. |
| `PakinnakaEnrichedPanel.jsx` | Chapter-3 enriched Pakiṇṇaka study panel, shown as an extra Chapter Explorer tab for chapter 3. Includes dynamic summary pills, section cards, item cards, and detail modal. |
| `PakinnakaDetailModal.jsx` | Detail modal for enriched chapter-3 items: Pali, Myanmar/English meanings, associated cittas, type/code, and `note_89_vs_121`. |
| `VithiEnrichedPanel.jsx` | Chapter-4 enriched vīthi panel: process-type sequences, 11 stages, stage links, and stage detail modal. |
| `VithiStageDetailModal.jsx` | Stage detail modal with definitions, linked citta IDs, cetasika IDs, and pakiṇṇaka refs. |
| `VithimuttaEnrichedPanel.jsx` | Chapter-5 enriched vīthimutta panel: overview, 3 functions, 7 vīthimutta cittas, and detail modal. |
| `VithimuttaDetailModal.jsx` | Vīthimutta function/citta detail with definitions, roles, function lists, citta refs, and cetasika IDs. |
| `RupaEnrichedPanel.jsx` | Chapter-6 enriched rūpa panel: overview, origin filters, 28 rūpa cards, and detail modal. |
| `RupaDetailModal.jsx` | Rūpa detail with definition, origin chips, nippanna status, and linked citta/cetasika/vīthimutta IDs. |
| `SamuccayaEnrichedPanel.jsx` | Chapter-7 enriched samuccaya panel: count pills, division filters, 15 category cards, and detail modal. |
| `SamuccayaDetailModal.jsx` | Samuccaya detail with definition, paired item lists, citta/cetasika links, and citta-index labels. |
| `CategoryCollectionPanel.jsx` | Shared panel for 007–009 style category datasets: counts, division filters, category cards, and shared detail modal. |
| `PaccayaEnrichedPanel.jsx` | Chapter-8 enriched dependency panel using `CategoryCollectionPanel`. |
| `KammatthanaEnrichedPanel.jsx` | Chapter-9 enriched meditation-subject panel using `CategoryCollectionPanel`. |
| `CittaAnalyzerModal.jsx` | Interactive Citta–Cetasika lab: searchable 89-citta list, computed properties (vedanā/hetu/kicca/dvāra), sampayoga-based cetasika associations, optional cetasikas, and enriched citta data. |
| `CittaEnrichedDetails.jsx` | Shared enriched-citta panel used by the analyzer and chapter item detail. Displays definition, sphere/group/jāti/feeling, association/prompting, roots, cetasikas, ārammaṇa, bhūmi, and notes. |

### Global tools

| File | Responsibility |
|---|---|
| `ConceptMapModal.jsx` | Interactive SVG connecting Paramattha 4 → Pariccheda 9 → 3 phases; clicking nodes navigates to topics/chapters. |
| `StudyToolsModal.jsx` | Global search, flashcards, and quiz tabs. Search supports Myanmar/Roman fuzzy matching; quiz score persists locally. |
| `StudyBookView.jsx` | Lazy-loaded study reader for the Narada and Bodhi books: resume last page, page bookmarks, chapter/section navigation, page slider, in-book search (chapter/book/both), keyword highlighting, glossary cross-links, notes/highlights, sepia/serif reading modes, keyboard/swipe paging, reading progress, quiz launch, and two-book comparison. |
| `UtilityModals.jsx` | Daily Dhamma seed, meditation timer (Web Audio chime + history), References, and About/usage guide. |
| `ModalShell.jsx` | Shared modal frame: backdrop, focusable close button, Escape handling, scrollable body, responsive max width. |

---

## 5. Data Access Layer — `src/lib/`

### `abhidhammaLoader.js`

Central data loader. It statically imports all chapter JSON files and builds normalized, cached records at module load.

**Core exports**

| Export | Description |
|---|---|
| `getMatikaData()` | Treatise metadata, 3 study phases, 9 Pariccheda descriptors. |
| `getAllParicchedas()` | Normalized 1–9 chapter records: titles, phase, key topics, sections, counts, structured data, metadata. |
| `getParicchedaByNumber(number)` | Single normalized chapter or `null`. |
| `getExamSummary()` | Chapter 10 exam/reference summary. |
| `getExamPointsByChapter(number)` | Key exam points for a chapter. |

**Enriched Citta exports (from `001_...cittas_89_121_enriched.json`)**

| Export | Description |
|---|---|
| `getEnrichedCitta(value)` | Lookup by object, `id_121`, `id_89`, `id`, Pali, Myanmar, or English. |
| `getEnrichedCittas89()` / `getEnrichedCittas121()` | Normalized enriched citta arrays. |
| `getEnrichedCittaCounts()` | Source counts plus loaded counts. |
| `getEnrichedSource()` | Source citation string. |

**Enriched Cetasika exports (from `002_...cetasikas_52_enriched.json`)**

| Export | Description |
|---|---|
| `getCetasikaGuideData()` | Full guide payload: source, chapter, computed counts, hierarchical categories/subgroups, 52 cetasikas, quiz presets. |
| `getCetasikaCounts()` | Computed `{ total, annasamana, akusala, sobhana }`. |
| `getCetasikaCategories()` | Three main categories with dynamically built subgroup item arrays. |
| `getCetasikaSubgroups(categoryId)` | Subgroups for a main category. |
| `getCetasikas()` | All 52 normalized cetasikas. |
| `getCetasikaById(id)` | Single cetasika by numeric ID. |

**Enriched Pakiṇṇaka exports (from `003_abhidhamma_pakinnaka_enriched.json`)**

| Export | Description |
|---|---|
| `getPakinnakaGuideData()` | Chapter-3 enriched guide: metadata, dynamic summary stats, 6 sections, and 43 normalized items. |
| `getPakinnakaSections()` | Normalized sections with item arrays. |
| `getPakinnakaItem(value)` | Lookup by ID, code, Pali Myanmar/Roman, or Myanmar/English name; also accepts raw chapter-3 items. |

Normalization handles differing legacy schemas for chapters 1–6 (full Pali sections, structured lists) versus chapters 7–9 (terms/summary structures), and adds safe fallbacks for optional fields.

### `content.js`

UI/domain constants and helpers:

- `treatise`, `studyPhases`, `paricchedas`
- `paramatthas` — 4 Paramattha card descriptors with theme classes and related-chapter IDs
- `phaseAccents` — phase color classes
- `toMyanmarDigits(value)`
- `findPariccheda(number)`, `findParamattha(id)`, `getRelatedParicchedas(id)`
- Re-exports of enriched citta/cetasika helpers from `abhidhammaLoader.js`

### `cittaAnalyzer.js`

Computes Citta–Cetasika associations from the chapter-2 sampayoga rules:

- `getCittaChoices()` — flattened 89 cittas with category/group context.
- `analyzeCitta(key)` — returns computed vedanā, hetu, kicca, dvāra, definite/optional cetasika groups, totals, and linked enriched citta data.

### `studyBookLoader.js`

Parses the two Markdown book exports (`?raw`) into page and chapter records:

- `getStudyBooks()` / `getStudyBook(id)` — metadata, pages, and 9 chapter ranges.
- `getStudyBookChapter(id, chapterNumber)` — chapter pages.
- `getStudyBookPage(id, pageNumber)` — single page.
- `searchStudyBook(id, query, limit, chapterNumber)` — in-book/chapter search with snippets.
- Page text is passed through an OCR/Pali cleanup dictionary for common `±`, `µ`, `º`, `½`, and mojibake sequences.

### `studyBookState.js`

Persists reader preferences and study state:

- Last reading position (`bookId`, chapter, page) and visited-page keys.
- Page bookmarks.
- Recent in-book searches.
- Per-page notes and saved text highlights.

### `studyBookGlossary.js`

Builds a lightweight glossary index from enriched cittas and cetasikas:

- `findGlossaryMatches(pageText, limit)` — page-ordered term matches.
- Results open `CittaAnalyzerModal` or `CetasikaDetailModal` through `uiEvents`.

### `studyData.js`

Builds the global search index, flashcards, and quiz bank:

- `searchTerms(query, filter, limit)` — fuzzy, diacritic-insensitive search across Myanmar/Roman Pali and enriched definitions.
- `getFeaturedEntries(limit)`
- `buildFlashcards(count)`
- `buildQuiz(count)`
- `readStudyScore()`, `recordStudyAnswer(isCorrect)`, `resetStudyScore()`
- `shuffle(list)`

### `progress.js`

Dashboard learning progress and cross-component progress notifications:

- `BOOKMARK_KEY`, `QUIZ_SCORE_KEY`, `PROGRESS_EVENT`
- `readBookmarkedChapters()`
- `readQuizScore()`
- `getLearningProgress()`
- `notifyProgressChange()`

---

## 6. Data Files — `src/lib/data/`

### Base / chapter data

| File | Role |
|---|---|
| `matika.json` | Treatise metadata, 3-phase study sequence, 9 Pariccheda names/topics. |
| `1_citta_pariccheda_full_pali-v3.json` | Chapter 1: full Pali sections, structured 89/121 citta categories. |
| `2_cetasika_pariccheda_full_pali.json` | Chapter 2: full Pali sections, 52 cetasika categories/subcategories. |
| `3_pakinnaka_pariccheda_full_pali.json` | Chapter 3: vedanā, hetu, kicca, dvāra, ārammaṇa, vatthu structures. |
| `4_vithi_pariccheda_full_pali.json` | Chapter 4: vīthi classifications and counts. |
| `5_vithimutta_pariccheda_full_pali.json` | Chapter 5: planes, rebirth, kamma, kamma-produced phenomena. |
| `6_rupa_pariccheda_full_pali.json` | Chapter 6: 28 rūpas, rūpa-kalāpas, nibbāna. |
| `7_samuccaya_pali_terms_data.json` | Chapter 7: structured Pali term groups (no full Pali text sections). |
| `8_paccaya_pariccheda_structured.json` | Chapter 8: Paṭiccasamuppāda and 24 paccayas with section summaries. |
| `9_kammatthana_pariccheda_structured.json` | Chapter 9: samatha/vipassanā structures and section summaries. |
| `10_abhidhamma_9_chapters_exam_summary.json` | Exam-oriented summaries, core counts, key points, Paramattha coverage. |

### Enriched datasets

| File | Role |
|---|---|
| `001_abhidhamma_cittas_89_121_enriched.json` | 89 cittas plus 121-expanded entries. Each entry includes Pali/Myanmar/English, sphere, group, jāti, roots, feeling, association, prompting, definition, cetasikas, `ārammaṇa`, `bhūmi`, and notes. Integrated in loader, analyzer, chapter details, search, flashcards, quiz. |
| `002_abhidhamma_cetasikas_52_enriched.json` | 52 cetasikas with hierarchical categories/subgroups, short descriptions, definitions, four-fold analysis, everyday examples, associated cittas, themes, and quiz presets. Integrated into the Citta & Cetasika Guide. |
| `003_abhidhamma_pakinnaka_enriched.json` | Chapter-3 enriched content (`summary_stats`, 6 sections, 43 items). Integrated through loader helpers, the chapter-3 “ပကိဏ်းအကျယ်” Explorer tab, `PakinnakaEnrichedPanel`/`PakinnakaDetailModal`, and enriched global search entries. |
| `004_abhidhamma_vithi_enriched.json` | Chapter-4 enriched vīthi data: 11 stages and 5 process types. Integrated through `VithiEnrichedPanel`/`VithiStageDetailModal` and the “ဝီထိအကျယ်” Explorer tab. |
| `005_abhidhamma_vithimut_enriched.json` | Chapter-5 enriched vīthimutta data: overview, 3 functions, 7 vīthimutta cittas. Integrated through `VithimuttaEnrichedPanel`/`VithimuttaDetailModal` and the “ဝီထိမုတ်အကျယ်” Explorer tab. |
| `006_abhidhamma_rupa_enriched.json` | Chapter-6 enriched rūpa data: overview, 4 origins, 28 rūpa types. Integrated through `RupaEnrichedPanel`/`RupaDetailModal` and the “ရုပ်အကျယ်” Explorer tab. |
| `007_abhidhamma_samuccaya_enriched.json` | Chapter-7 enriched samuccaya data: counts, citta index, 15 categories with paired items and links. Integrated through `SamuccayaEnrichedPanel`/`SamuccayaDetailModal` and the “သမုစ္စည်းအကျယ်” Explorer tab. |
| `008_abhidhamma_paccaya_enriched.json` | Chapter-8 enriched paccaya data: counts, citta index, 4 category divisions with paired items and links. Integrated through `PaccayaEnrichedPanel` and the “ပစ္စည်းအကျယ်” Explorer tab. |
| `009_abhidhamma_kammatthana_enriched.json` | Chapter-9 enriched kammaṭṭhāna data: counts, citta index, 5 category divisions with paired items and links. Integrated through `KammatthanaEnrichedPanel` and the “ကမ္မဋ္ဌာန်းအကျယ်” Explorer tab. |
| `study_book/abhidhamma.md` | 486-page Markdown export of Narada Maha Thera’s *A Manual of Abhidhamma* (English/Pali). |
| `study_book/Comprehensive-Manual-of-Abhidhamma.md` | 428-page Markdown export of Bhikkhu Bodhi’s *A Comprehensive Manual of Abhidhamma* (English/Pali). |

### Chapter data shape notes

- Chapters 1–6 expose `metadata`, `full_pali_text_sections`, and a `structured_*` block.
- Chapters 8–9 expose `section_summaries` and `structured_*_list`.
- Chapter 7 exposes `sections` containing Pali term categories/groups/items.
- Chapters 7–9 have no full Pali passage reader content; the reader falls back to section summaries or notices.
- `abhidhammaLoader.js` normalizes all of these into a common chapter shape; existing raw `structured`/`raw` references are retained for visual tree rendering.

---

## 7. Feature / Navigation Map

```text
Dashboard
├─ Hero Paramattha card → Paramattha placeholder view
├─ Concept Map banner → ConceptMapModal
│  └─ node click → Pariccheda view or Paramattha view
├─ Learning Progress
│  └─ localStorage: bookmarked chapters + quiz score
└─ Pariccheda Roadmap
   └─ phase filter → chapter card → ChapterExplorer
      ├─ Visual Breakdown tab
      │  ├─ ch.1 brief/detailed toggle
      │  ├─ structured category tree
      │  └─ item click → item detail / enriched citta detail
      ├─ Pakiṇṇaka Enriched tab (chapter 3 only)
      │  ├─ summary pills → section filter
      │  └─ item card → PakinnakaDetailModal
      └─ Pali Reader tab
         ├─ Roman show/hide
         ├─ A− / A+ font sizing
         └─ chapter bookmark → progress event

App Header actions
├─ Search → StudyToolsModal (Search / Flashcards / Quiz)
├─ Daily Seed → UtilityModals(daily)
├─ Citta Analyzer → CittaAnalyzerModal
├─ Meditation Timer → UtilityModals(timer)
├─ Citta & Cetasika Guide → CetasikaGuide view
│  ├─ summary pills filter categories
│  └─ cetasika card → CetasikaDetailModal
├─ Concept Map → ConceptMapModal
├─ References → UtilityModals(references)
└─ About → UtilityModals(about)
```

---

## 8. Local Storage Keys

| Key | Value | Used by |
|---|---|---|
| `abhidhamma:bookmarked-chapters:v1` | Array of chapter numbers | `ChapterExplorer`, `progress.js` |
| `abhidhamma:bookmarked-sections:v1` | Array of `chapterNumber:sectionId` strings | `ChapterExplorer`, `progress.js` |
| `abhidhamma:study-score:v1` | `{ attempted, correct, topics: { [topic]: { attempted, correct } } }` | `studyData.js`, `progress.js` |
| `abhidhamma:meditation-sessions:v1` | Array of `{ id, minutes, completedAt }` | `UtilityModals` timer |
| `abhidhamma:study-book-state:v1` | `{ last, bookmarks, readPages }` | Study book reader |
| `abhidhamma:study-book-searches:v1` | Recent search strings | Study book reader |
| `abhidhamma:study-book-notes:v1` | Per-page `{ note, translation, highlights[] }` map | Study book reader |
| `abhidhamma:study-book-dictionary:v1` | User OCR/Pali correction pairs | Study book reader |

Progress updates are broadcast through `window` event `abhidhamma:progress-changed` plus the browser `storage` event, keeping the dashboard progress bar in sync.

---

## 9. Styling & Theme

Main stylesheet: `src/index.css` (Tailwind v4).

Key theme tokens:

- Backgrounds: `#0f172a` (midnight), `#1e293b` (panel), `#0b1120` gradient end
- Gold: `#fde047`, `#facc15`, `#eab308`, `#ca8a04`
- Cetasika emerald: `#10b981` / `#6ee7b7`
- Rūpa amber: `#f59e0b` / `#fcd34d`
- Nibbāna indigo: `#6366f1` / `#a5b4fc`
- Text: `#f8fafc`; muted: `#94a3b8`
- Fonts: Inter + Noto Sans Myanmar + Padauk/Pyidaungsu fallbacks

Reusable utilities include `app-shell`, `glass-card`, `hero-surface`, `hero-grid`, `gold-text`, accent bars for gold/cetasika/rupa/nibbāna, `myanmar-text`, and `no-scrollbar`.

Responsive patterns:

- Mobile header action bar collapses behind a “ကိရိယာများ” toggle.
- Roadmap and tool grids switch from 1 → 2 → 3 columns.
- Modals use `max-h-[92dvh]` with scrollable bodies.
- Concept Map SVG scrolls horizontally on narrow screens.

---

## 10. Data Lookup and Matching Rules

### Chapter lookup

- Chapter numbers are numeric keys 1–9.
- Phase membership comes from `matika.json`’s `study_sequence`.
- Chapter records are normalized once at module load.

### Enriched Citta matching

Order used by `getEnrichedCitta(value)`:

1. `id_121` (for 121-expanded lokuttara entries)
2. `id_89`
3. generic `id`
4. normalized Pali text
5. Myanmar text
6. English text

Chapter-1 visual items with `id_121` (detailed lokuttara) resolve to the expanded record; regular cittas resolve by `id`/`id_89`.

### Enriched Cetasika grouping

- Categories in JSON: `all`, `annasamana`, `akusala`, `sobhana`.
- Guide excludes `all` from the three rendered category containers and uses it for the total pill.
- Subgroup item arrays are built dynamically by filtering `category.id` + `subgroup.id`; count badges use actual loaded lengths with JSON count fallback.

---

## 11. Current Limitations / Notes

- **Bundle:** enriched JSON is split into separate data chunks (largest ≈836 kB minified / ≈37 kB gzip) via Rolldown `codeSplitting`; the app index chunk is ≈215 kB. Further lazy-loading of chapter views is still possible.
- **Paramattha detail:** the 4 Paramattha detail view is still a placeholder; chapter and cetasika detail experiences are implemented.
- **Bookmark granularity:** both chapters and Pali sections can be bookmarked. Section bookmarks are stored as `chapter:section` keys.
- **Chapter 7–9 reader:** these chapters are structured-term datasets and do not include full Pali passages; the Pali Reader shows summaries or a notice.
- **Enriched data source differences:** the enriched citta dataset’s cetasika count/list may differ from the computed sampayoga rules. The analyzer shows enriched source data separately from the computed association count.
- **Study books:** the two Markdown exports are English/Pali sources; the reader pairs them with Myanmar chapter summaries from the enriched data. PDF text extraction leaves some Pali diacritics corrupted.
- **Directory naming:** modals live in `src/components/`, not `src/components/modals/`.
- **Unused legacy files:** `src/App.css`, starter SVGs, and some assets are retained but not part of the active UI.

---

## 12. Validation

Current project checks:

```bash
npm run lint     # ESLint: JS recommended + React Hooks + React Refresh
npm run build    # Vite production build
```

Both currently pass. The build emits a chunk-size warning because all JSON datasets are included in the main bundle.
