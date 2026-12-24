import type { ReactNode } from "react";

/** The text with these words of it in bold. */
export function withBold(text: string, words: readonly string[]): ReactNode {
  const parts = text.split(new RegExp(`(${words.join("|")})`));
  return parts.map((part, index) => (words.includes(part) ? <strong key={index} className="font-bold">{part}</strong> : part));
}
