import { useState } from "react";

/** As `useCompiledProbe()`, for a `.tsx` file: what it hands out is one object at every render only when compiled. */
export function CompiledProbe({ onDraw }: { onDraw: (value: object) => void }) {
  const [value] = useState(0);
  const made = { value };
  return <button onClick={() => onDraw(made)}>probe</button>;
}
