export const OPEN_CITTA_EVENT = "abhidhamma:open-citta";
export const OPEN_CETASIKA_EVENT = "abhidhamma:open-cetasika";

export function openCittaAnalyzer(id) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CITTA_EVENT, { detail: { id } }),
  );
}

export function openCetasikaDetail(id) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CETASIKA_EVENT, { detail: { id } }),
  );
}
