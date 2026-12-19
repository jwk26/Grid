import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DATE_NUMBER_ROWS } from "@/lib/locale/format-date-rows";

// The copy table is the source of the resources' values (SPEC Copy and Localization "Resources"):
// every moved row must render, from the resources, as the table writes it. Slot names inside `{…}`
// document meaning only and are not compared.

const TABLE = path.resolve(__dirname, "../../../docs/brainstorming/2026-11-17-korean-first/copy/ko-copy.tsv");

interface TableRow {
  id: string;
  group: string;
  settled: string;
}

function readTable(): TableRow[] {
  const [header, ...lines] = readFileSync(TABLE, "utf8").split("\n").filter((line) => line.length > 0);
  const columns = header.split("\t");
  const at = (name: string) => {
    const index = columns.indexOf(name);
    if (index === -1) throw new Error(`no column ${name}`);
    return index;
  };
  const [id, group, settled] = [at("번호"), at("화면"), at("확정")];
  return lines.map((line) => {
    const cells = line.split("\t");
    return { id: cells[id], group: cells[group], settled: cells[settled] };
  });
}

const slotless = (text: string) => text.replace(/\{[^{}]+\}/g, "{}");

describe("copy table: 날짜 · 숫자", () => {
  const rows = readTable().filter((row) => row.group === "날짜 · 숫자");

  it("moves every row that has a settled Korean value, and only those", () => {
    const moved = rows.filter((row) => row.settled !== "").map((row) => row.id);
    expect(moved).toHaveLength(43);
    expect(Object.keys(DATE_NUMBER_ROWS).sort()).toEqual([...moved].sort());
  });

  it.each(rows.filter((row) => row.settled !== "").map((row) => [row.id, row.settled]))(
    "%s renders its 확정 in Korean",
    (id, settled) => {
      expect(slotless(DATE_NUMBER_ROWS[id]("ko"))).toBe(slotless(settled));
    },
  );
});
