import { createContext, useContext } from "react";

const noop = () => {};

export const CrossRefContext = createContext({
  openCitta: noop,
  openCetasika: noop,
  openVithiStage: noop,
  openRupa: noop,
  openVithimutta: noop,
  openChapter: noop,
});

export function useCrossRef() {
  return useContext(CrossRefContext);
}
