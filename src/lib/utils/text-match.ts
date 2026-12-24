/** A text as the launcher compares it: its case and its spaces aside, so 할일 finds 할 일 (SCHEMA Key Queries, Text search). */
export const comparable = (text: string): string => text.toLowerCase().replace(/\s/g, "");
