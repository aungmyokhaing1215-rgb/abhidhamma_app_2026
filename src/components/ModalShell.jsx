import { useEffect, useId } from "react";
import { CloseIcon } from "./Icons";

export default function ModalShell({
  eyebrow,
  title,
  onClose,
  children,
  maxWidth = "max-w-5xl",
}) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`animate-modal-in relative flex max-h-[92dvh] w-full ${maxWidth} flex-col overflow-hidden rounded-3xl border border-slate-700/70 bg-midnight/95 shadow-[0_40px_140px_-40px_rgba(2,6,23,1)]`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-700/60 bg-slate-900/60 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {eyebrow ? (
              <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
                {eyebrow}
              </span>
            ) : null}
            <h2
              id={titleId}
              className="mt-1 text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်ရန်"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-700/70 bg-slate-800/60 text-slate-400 transition hover:border-gold-500/40 hover:text-white"
          >
            <CloseIcon className="size-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>
      </div>
    </div>
  );
}
