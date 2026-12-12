import { describe, expect, it } from "vitest";
import { buildBackupList, isBackupName, resolveBackupName, type ListedFile } from "./backup-list.ts";

const ID = "3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b";
const OTHER = "11111111-1111-4111-8111-111111111111";
const p = `accounts/${ID}/`;

describe("buildBackupList", () => {
  it("lists date slots and pre-restore files newest first by the time in their names", () => {
    const list = buildBackupList(ID, [
      { key: `${p}2026-11-05.json.gz`, size: 10, lastModified: Date.parse("2026-11-05T03:00:12Z"), etag: "e5" },
      { key: `${p}identity.json`, size: 1 },
      { key: `${p}pre-restore/2026-11-06T09-30-00Z.json.gz`, size: 20, lastModified: Date.parse("2026-11-06T09:30:01Z"), etag: "e6" },
      { key: `${p}2026-11-07.json.gz`, size: 30, lastModified: Date.parse("2026-11-07T03:00:00Z"), etag: "e7" },
      { key: `accounts/${OTHER}/2026-11-08.json.gz`, size: 40 },
    ]);
    expect(list).toEqual([
      { name: "2026-11-07", kind: "daily", at: Date.parse("2026-11-07T00:00:00Z"), size: 30, etag: "e7" },
      { name: "pre-restore/2026-11-06T09-30-00Z", kind: "pre_restore", at: Date.parse("2026-11-06T09:30:00Z"), size: 20, etag: "e6" },
      { name: "2026-11-05", kind: "daily", at: Date.parse("2026-11-05T00:00:00Z"), size: 10, etag: "e5" },
    ]);
  });

  it("ignores last-modified: copied objects keep their dates whatever the copy order or time", () => {
    // A recovery copy gives every object a new last-modified time, in copy order (here reversed).
    const copied = [
      { key: `${p}2026-11-05.json.gz`, size: 1, lastModified: Date.parse("2026-12-12T09:00:03Z"), etag: "a" },
      { key: `${p}2026-11-07.json.gz`, size: 1, lastModified: Date.parse("2026-12-12T09:00:01Z"), etag: "b" },
      { key: `${p}2026-11-06.json.gz`, size: 1, lastModified: Date.parse("2026-12-12T09:00:02Z"), etag: "c" },
      { key: `${p}pre-restore/2026-11-06T12-00-00Z.json.gz`, size: 1, lastModified: Date.parse("2026-12-12T09:00:00Z"), etag: "d" },
    ];
    const names = (l: ListedFile[]) => buildBackupList(ID, l).map((e) => e.name);
    const expected = ["2026-11-07", "pre-restore/2026-11-06T12-00-00Z", "2026-11-06", "2026-11-05"];
    expect(names(copied)).toEqual(expected);
    expect(names([...copied].reverse())).toEqual(expected);
    expect(buildBackupList(ID, copied).map((e) => e.at)).toEqual([
      Date.parse("2026-11-07T00:00:00Z"), Date.parse("2026-11-06T12:00:00Z"),
      Date.parse("2026-11-06T00:00:00Z"), Date.parse("2026-11-05T00:00:00Z"),
    ]);
  });

  it("takes the time from the name when storage gives no last-modified", () => {
    const list = buildBackupList(ID, [
      { key: `${p}2026-11-05.json.gz`, size: 1 },
      { key: `${p}pre-restore/2026-11-05T12-00-00Z.json.gz`, size: 2 },
    ]);
    expect(list.map((e) => [e.name, e.at])).toEqual([
      ["pre-restore/2026-11-05T12-00-00Z", Date.parse("2026-11-05T12:00:00Z")],
      ["2026-11-05", Date.parse("2026-11-05T00:00:00Z")],
    ]);
  });

  it("orders equal times by name, newest name first, whatever the input order", () => {
    // A daily slot at 00:00:00 UTC and a pre-restore file at the same second share `at`.
    const a = { key: `${p}2026-11-05.json.gz`, size: 1 };
    const b = { key: `${p}pre-restore/2026-11-05T00-00-00Z.json.gz`, size: 1 };
    const expected = ["pre-restore/2026-11-05T00-00-00Z", "2026-11-05"];
    expect(buildBackupList(ID, [a, b]).map((e) => e.name)).toEqual(expected);
    expect(buildBackupList(ID, [b, a]).map((e) => e.name)).toEqual(expected);
  });
});

describe("resolveBackupName", () => {
  it("maps a list name to a key inside the account's own prefix", () => {
    expect(resolveBackupName(ID, "2026-11-07")).toBe(`${p}2026-11-07.json.gz`);
    expect(resolveBackupName(ID, "pre-restore/2026-11-07T12-30-05Z")).toBe(`${p}pre-restore/2026-11-07T12-30-05Z.json.gz`);
  });

  it("refuses an object key, a path, an impossible date and anything else", () => {
    for (const n of [`${p}2026-11-07.json.gz`, "../x", "2026-02-30", "2026-13-01", "identity.json", "pre-restore/../x",
      "pre-restore/2026-11-07T25-00-00Z", "", null, 5]) {
      expect(resolveBackupName(ID, n)).toBeNull();
    }
  });

  it("isBackupName accepts the same shapes", () => {
    expect(isBackupName("2026-11-07")).toBe(true);
    expect(isBackupName("pre-restore/2026-11-07T12-30-05Z")).toBe(true);
    expect(isBackupName("2026-02-30")).toBe(false);
    expect(isBackupName("accounts/x")).toBe(false);
  });
});
