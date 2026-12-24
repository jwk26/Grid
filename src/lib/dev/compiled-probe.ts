import { useState } from "react";

/** Only for its test: compiled by the React Compiler it gives one object at every render, as written a new one. */
export function useCompiledProbe(): object {
  const [value] = useState(0);
  return { value };
}
