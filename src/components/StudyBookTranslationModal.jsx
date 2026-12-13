import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";

export default function StudyBookTranslationModal({
  translation,
  onClose,
}) {
  if (!translation) return null;

  return (
    <ModalShell
      eyebrow="Myanmar Translation · Draft"
      title={
        "အခန်း " +
        toMyanmarDigits(translation.chapterNumber) +
        " မြန်မာဘာသာပြန်"
      }
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-gold-500/25 bg-gold-500/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
            {translation.titlePali}
          </p>
          <p className="myanmar-text mt-1 text-lg font-bold text-ink">
            {translation.titleMm}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {translation.titleEn}
          </p>
          <p className="myanmar-text mt-2 text-[11px] leading-relaxed text-slate-400">
            {translation.note}
          </p>
        </div>

        <div className="space-y-3">
          {translation.sections.map((section, index) => (
            <article
              key={section.id}
              className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    အပိုင်း {toMyanmarDigits(index + 1)}
                  </p>
                  <h3 className="myanmar-text mt-1 text-sm font-semibold text-ink">
                    {section.titleMm}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {section.titleEn}
                  </p>
                </div>
              </div>
              <p className="myanmar-text mt-2 text-xs leading-relaxed text-slate-300">
                {section.summaryMm}
              </p>
              {Array.isArray(section.terms) && section.terms.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {section.terms.map((term) => (
                    <span
                      key={term.pali + "-" + term.mm}
                      className="rounded-full border border-slate-700/60 bg-slate-950/40 px-2 py-0.5 text-[10px] text-slate-400"
                    >
                      <span className="text-gold-300/90">{term.pali}</span>
                      <span className="mx-1 text-slate-600">·</span>
                      <span className="myanmar-text">{term.mm}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <p className="text-[10px] leading-relaxed text-slate-500">
          Source: {translation.source}
        </p>
      </div>
    </ModalShell>
  );
}
