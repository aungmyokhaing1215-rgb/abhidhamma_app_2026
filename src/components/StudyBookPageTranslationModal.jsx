import ModalShell from "./ModalShell";
import { toMyanmarDigits } from "../lib/content";

export default function StudyBookPageTranslationModal({
  translation,
  onClose,
}) {
  if (!translation) return null;

  return (
    <ModalShell
      eyebrow="Myanmar Translation · Draft"
      title={
        "PDF စာမျက်နှာ " +
        toMyanmarDigits(translation.pdfPage) +
        " မြန်မာပြန်"
      }
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] text-gold-300">
            Book page {toMyanmarDigits(translation.bookPage)}
          </span>
          <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
            PDF page {toMyanmarDigits(translation.pdfPage)}
          </span>
          <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400">
            {translation.batchId}
          </span>
        </div>

        <p className="myanmar-text whitespace-pre-line text-sm leading-[1.9] text-slate-200">
          {translation.translationMm}
        </p>

        {translation.note ? (
          <p className="myanmar-text border-t border-slate-700/60 pt-3 text-[10px] leading-relaxed text-slate-500">
            {translation.note}
          </p>
        ) : null}
      </div>
    </ModalShell>
  );
}
