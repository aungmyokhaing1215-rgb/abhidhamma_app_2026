import { CrossRefContext } from "../lib/crossRefContext";

export default function CrossRefProvider({ value, children }) {
  return (
    <CrossRefContext.Provider value={value}>
      {children}
    </CrossRefContext.Provider>
  );
}
