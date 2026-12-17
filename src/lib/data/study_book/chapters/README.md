# Study Book Chapter Splits

Each file preserves the original `## Page N` markers and Pali text.
Translate one file at a time and return the same page markers in the output.

## Qwen4 translation workflow

1. Open one `chapter-XX-*.md` file and translate only the English prose into Myanmar.
2. Keep every `## Page N` marker exactly as it is.
3. Keep Pali terms/quotes (do not invent Pali); use the project glossary where possible.
4. Save the translated Markdown to `src/lib/data/study_book/mm/qwen4/<book>/<same-file-name>`.
5. Import it with: `npm run translation:import -- --book bodhi --chapter 1`.
6. Audit with `npm run translation:qa`; the app auto-loads `mm/full/*.json`.

Suggested prompt:

```text
Translate this Abhidhamma chapter from English/Pali into accurate, natural Myanmar (Burmese).
Preserve every `## Page N` marker exactly and keep the same page order.
Do not translate or invent Pali; explain Pali terms in Myanmar when needed.
Do not omit lists, tables, numbers, or examples. Return only the translated Markdown.
```

## A Manual of Abhidhamma (`narada`)

| Chapter | File | English title | Myanmar title | PDF pages |
|---|---|---|---|---|
| 1 | `chapter-01-citta.md` | Consciousness | စိတ်ပိုင်း | 16–96 |
| 2 | `chapter-02-cetasika.md` | Mental Factors | စေတသိက်ပိုင်း | 97–165 |
| 3 | `chapter-03-pakinnaka.md` | Miscellaneous | ပကိဏ်းပိုင်း | 166–230 |
| 4 | `chapter-04-vithi.md` | Cognitive Process | ဝီထိပိုင်း | 231–264 |
| 5 | `chapter-05-vithimutta.md` | Process-Freed | ဝီထိမုတ်ပိုင်း | 265–321 |
| 6 | `chapter-06-rupa.md` | Matter | ရုပ်ပိုင်း | 322–360 |
| 7 | `chapter-07-samuccaya.md` | Categories | သမုစ္စည်းပိုင်း | 361–395 |
| 8 | `chapter-08-paccaya.md` | Conditionality | ပစ္စည်းပိုင်း | 396–429 |
| 9 | `chapter-09-kammatthana.md` | Meditation Subjects | ကမ္မဋ္ဌာန်းပိုင်း | 430–486 |

## A Comprehensive Manual of Abhidhamma (`bodhi`)

| Chapter | File | English title | Myanmar title | PDF pages |
|---|---|---|---|---|
| 1 | `chapter-01-citta.md` | Consciousness | စိတ်ပိုင်း | 50–102 |
| 2 | `chapter-02-cetasika.md` | Mental Factors | စေတသိက်ပိုင်း | 103–140 |
| 3 | `chapter-03-pakinnaka.md` | Miscellaneous | ပကိဏ်းပိုင်း | 141–175 |
| 4 | `chapter-04-vithi.md` | Cognitive Process | ဝီထိပိုင်း | 176–211 |
| 5 | `chapter-05-vithimutta.md` | Process-Freed | ဝီထိမုတ်ပိုင်း | 212–260 |
| 6 | `chapter-06-rupa.md` | Matter | ရုပ်ပိုင်း | 261–290 |
| 7 | `chapter-07-samuccaya.md` | Categories | သမုစ္စည်းပိုင်း | 291–318 |
| 8 | `chapter-08-paccaya.md` | Conditionality | ပစ္စည်းပိုင်း | 319–355 |
| 9 | `chapter-09-kammatthana.md` | Meditation Subjects | ကမ္မဋ္ဌာန်းပိုင်း | 356–428 |

