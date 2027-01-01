import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { connect, expectDbError, withActor } from "./helpers/db";
import { DAY, sound } from "./helpers/scene";
import { createTestUser, type TestUser } from "./helpers/users";

// Task 339: dev.seed_board_items(), what the final board draws in the Archive and the Trash beside the guest seed
// (supabase/seed.sql, local only). The outlines below were written from grid-final-board@d32fc5f, apart from the SQL:
// src/archive/Archive52.tsx (COV52, HUNT, MOVE24), src/trash/trash-data.ts and the Korean names in src/trash/Trash.tsx.
//
// One line is one item: its title; `{icon colour}` of a project, the colour as the board numbers it; `!` high priority;
// `~` its deadline, a day in the Archive and days from now in Trash; `✓` finished; `:` the steps of a task or the rows
// of an idea, a finished one with ✓. What is inside stands below it, two spaces in, in reading order (projects first).

const HOUR = 3_600_000;
type Variant = "rest" | "long" | "sep-child" | "parent-arch" | "days";
const VARIANTS: Variant[] = ["rest", "long", "sep-child", "parent-arch", "days"];
type Item = Record<string, unknown> & {
  id: string; title: string; parent_id: string | null; x: number; y: number; level?: number; icon: string; color?: string; priority?: string | null;
  status?: string; deadline: number | null; deleted_at: number | null; archived_at: number | null; system_role?: string | null; mtime: number; created_at: number;
};
type Account = { at: number; nodes: Item[]; bits: Item[]; items: Item[]; byId: Map<string, Item>; steps: Map<string, { title: string; status: string }[]>; ideaRows: Map<string, string[]>; before: Map<string, Item> };

const tasks = (n: number, done = n, indent = 2) =>
  Array.from({ length: n }, (_, i) => `${" ".repeat(indent)}할 일 ${i + 1}${i < done ? " ✓" : ""}`).join("\n");

/** The covers, the newest first: day, place, what the cover says, then what is inside. */
const COVERS = [
  ["2026-11-20", "홈", `집 구하기 {Home 4} ~11-15
  동네 알아보기 {Sprout 1} ~11-08
    출퇴근 길 걸어 보기 ~11-06 ✓: 아침 8시에 한 번 ✓ / 퇴근길에 한 번 ✓
    근처 마트 · 병원 확인 ~11-08 ✓
  매물 보기 {Home 3} ~11-09
    현장 둘러보기 {Home 2} ~11-09
      망원동 투룸 보기 ~11-07 ✓: 수압 확인하기 ✓ / 햇빛 드는 시간 보기 ✓ / 곰팡이 살피기 ✓
      합정동 오피스텔 보기 ~11-08 ✓
      성산동 빌라 보기 ~11-09 ✓
    부동산 세 곳 연락하기 ~11-03 ✓
    예산 안 매물 추리기 ~11-04 ✓
  계약하기 {PenLine 0} ~11-14
    등기부등본 확인하기 ~11-10 ✓
    계약서 쓰기 ! ~11-11 ✓: 특약 확인하기 ✓ / 잔금 날짜 정하기 ✓ / 확정일자 받기 ✓
    잔금 치르기 ~11-14 ✓
  예산 정하기 ~11-01 ✓
  대출 상담 받기 ~11-05 ✓: 은행 두 곳 비교하기 ✓ / 서류 챙기기 ✓
  이사 날짜 정하기 ~11-15 ✓`],
  ["2026-11-06", "홈 › 사이트 개편", `로고 다시 그리기 {PenLine 0}\n${tasks(5)}`],
  ["2026-10-24", "홈 › 팀 워크숍", `가을 워크숍 {Lightbulb 1}\n  준비 {Folder 1}\n${tasks(3, 3, 4)}\n  진행 {Folder 1}\n${tasks(3, 3, 4)}\n${tasks(3)}`],
  ["2026-09-30", "홈", `2025 건강검진 {Heart 2}\n${tasks(4)}`],
  ["2026-07-08", "홈 › 팀 워크숍", `2분기 회고 {Music 3}\n${tasks(3, 1)}`],
  ["2026-06-02", "홈", `제주 여행 {Plane 4}\n  숙소와 항공 {Folder 4}\n${tasks(4, 4, 4)}\n  다닐 곳 {Folder 4}\n${tasks(4, 4, 4)}\n${tasks(3)}`],
  ["2026-04-15", "홈", `스페인어 A1 {Languages 1}\n${tasks(8, 5)}`],
  ["2026-01-05", "홈", `2025 가계부 {Wallet 3}\n${tasks(12)}`],
  ["2026-01-03", "홈 › Reading list", `2025 읽은 책 {BookOpen 0}\n${tasks(24)}`],
  ["2024-03-10", "홈", `2024 이사 {Home 2} ~03-10
  짐 싸기 {Briefcase 3} ~03-09
    옷 정리하기 ~02-20 ✓: 계절 옷 먼저 ✓ / 안 입는 옷 기부하기 ✓
    책 상자에 담기 ~02-24 ✓
    주방 그릇 싸기 ~03-02 ✓: 깨지는 것 신문지로 싸기 ✓ / 상자에 ‘주방’ 쓰기 ✓
    냉장고 비우기 ~03-07 ✓
    가구 사진 찍어 두기 ~03-08 ✓
    이삿날 가방 꾸리기 ~03-09 ✓: 충전기 ✓ / 세면도구 ✓ / 서류 ✓
  업체 · 계약 {PenLine 0} ~02-28
    업체 세 곳 견적 받기 ~02-05 ✓: 방문 견적 날짜 잡기 ✓ / 짐 양 사진 보내기 ✓
    업체 정하기 ! ~02-12 ✓
    계약금 보내기 ~02-13 ✓
    사다리차 예약하기 ~02-28 ✓
  새 집 정리 {Sprout 1} ~03-10
    입주 청소 ~03-09 ✓
    인터넷 옮기기 ~03-06 ✓: 설치 날짜 잡기 ✓
    커튼 달기 ~03-10 ✓
    가구 배치하기 ~03-10 ✓
    집들이 날짜 정하기 ~03-10 ✓
  이사 날짜 정하기 ~01-28 ✓
  전입신고 ~03-10 ✓
  관리비 정산 ~03-10 ✓`],
] as const;
/** Projects and tasks inside, and whether the cover has its ✓ (COV52 `p`, `b`, `done`). */
const COVER_COUNTS = [[4, 13, true], [0, 5, true], [2, 9, true], [0, 4, true], [0, 3, false], [2, 11, true], [0, 8, false], [0, 12, true], [0, 24, true], [3, 18, true]] as const;

/** The rows of Trash, the newest first: days left, place, and the item with what is inside. */
type TrashRow = readonly [left: number, place: string, outline: string];
const LEADS: TrashRow = [29, "홈 › 사이트 개편", `예전 협력사 목록 {Sprout 7}
  블루라인에 다시 연락
  견적 후속 메일
  협력사 시트 고치기
  단가표 보내기 ✓`];
const REST: TrashRow[] = [
  [30, "홈 › 사이트 개편 › 콘텐츠", "삭제한 소개 초안"],
  [30, "홈 › 사이트 개편", "이벤트 페이지 {Gift 5} ~-1\n  이벤트 문구 쓰기 ✓\n  배너 크기 정하기\n  당첨자 안내 메일"],
  [30, "아이디어", "책상 조명 고르기: 책상 깊이 재기 / 8만 원 아래 조명 세 개 비교하기 / 따뜻한 색 전구 확인하기 / 동생에게 쓰던 조명 묻기"],
  LEADS,
  [23, "홈 › Travel › Lisbon", "리스본 항공권 예약 ~12: 항공사 두 곳 비교 ✓ / 3월 14일 앞뒤로 날짜 고르기 / 여행 카드로 결제"],
  [13, "홈 › 가계부", `2024 연말정산 {Wallet 3}
  영수증 {Wallet 3}
    1월 영수증 스캔 ✓
    2월 영수증 스캔 ✓
    3월 영수증 스캔
    약국 영수증 분류
  공제 서류 {Home 4}
    기부금 영수증 모으기
    재택 비용 합산
    의료비 목록 만들기
  신고 양식 {PenLine 2}
    작년 신고서 내려받기
  세무사 상담 예약`],
  [12, "아카이브", "2025 인턴 지원 {Folder 0}\n  감사 메일 보내기 ✓\n  코딩 테스트 준비 ✓"],
  [2, "홈 › 운동", "헬스 일정 {Dumbbell 6}\n  트레이너 예약\n  주간 계획표 출력"],
  [0, "홈 › 사이트 개편 › 마케팅", "봄 뉴스레터 초안을 쓰고 구독자 전체에게 보내기: 머리말 쓰기 / 사진 세 장 고르기"],
];
const STEPS_TWO = "\n  첫 단계\n  둘째 단계";
const LONG: TrashRow[] = [
  [29, "홈 › 집안일", "헬스장 카드 갱신"], [28, "홈", `주말 장터 부스 {Gift 1}${STEPS_TWO}`], [27, "홈 › 집안일", "새 파스타집 가 보기"],
  [26, "홈", `팟캐스트 아이디어 {Music 2}${STEPS_TWO}`], [25, "홈 › 집안일", "도서관 책 반납"], [22, "홈 › 집안일", "욕실 수도꼭지 고치기"],
  [21, "홈", `스페인어 A1 교재 {Languages 4}${STEPS_TWO}`], [19, "홈 › 집안일", "프린터 잉크 주문"], [18, "홈", `스케치북 연작 {Lightbulb 5}${STEPS_TWO}`],
  [16, "홈 › 집안일", "치과 예약 옮기기"], [15, "홈", `베란다 허브 {Sprout 7}${STEPS_TWO}`], [11, "홈 › 집안일", "옛 휴대폰 요금제 해지"],
  [8, "홈", `결혼식 플레이리스트 {Music 3}${STEPS_TWO}`], [5, "홈 › 집안일", "주차 과태료 내기"],
];
const titleOf = ([, , outline]: TrashRow) => outline.split("\n")[0].replace(/(: | [{~!✓]).*$/, "");
/** These rows by their titles, in the order given. */
const inOrder = (rows: TrashRow[], ...titles: string[]) =>
  titles.map((title) => rows.find((row) => titleOf(row) === title) ?? expect.fail(`no row ${title}`));
const NEWS = "봄 뉴스레터 초안을 쓰고 구독자 전체에게 보내기";
const PORTFOLIO: TrashRow = [17, "아카이브 › 2025 인턴 지원", "포트폴리오 링크 보내기"];
const LEADS_WITH_SEP: TrashRow = [LEADS[0], LEADS[1], LEADS[2].replace("  협력사 시트", "  인테리어 업체에 메일\n  협력사 시트")];
const DAYS: TrashRow[] = [
  [3, "홈 › 집안일", "여름옷 정리하기"], [1, "홈 › 집안일", "자전거 바퀴 갈기"],
  [30, "홈", "베란다 정리 {Folder 6}\n  선반 주문하기\n  화분 옮기기"], // 2 of its own, 30 by the task in it
];
const TRASH: Record<Variant, TrashRow[]> = {
  rest: REST,
  // The board's order by time (LONG in trash-data.ts), with the seed's own row first.
  long: inOrder([...REST, ...LONG], "삭제한 소개 초안", "이벤트 페이지", "책상 조명 고르기", "예전 협력사 목록", "헬스장 카드 갱신", "주말 장터 부스", "새 파스타집 가 보기",
    "팟캐스트 아이디어", "도서관 책 반납", "리스본 항공권 예약", "욕실 수도꼭지 고치기", "스페인어 A1 교재", "프린터 잉크 주문", "스케치북 연작", "치과 예약 옮기기", "베란다 허브",
    "2024 연말정산", "2025 인턴 지원", "옛 휴대폰 요금제 해지", "결혼식 플레이리스트", "주차 과태료 내기", "헬스 일정", NEWS),
  "sep-child": REST.map((row) => (row === LEADS ? LEADS_WITH_SEP : row)),
  "parent-arch": inOrder([...REST, PORTFOLIO], "삭제한 소개 초안", "이벤트 페이지", "책상 조명 고르기", "예전 협력사 목록", "리스본 항공권 예약", "포트폴리오 링크 보내기",
    "2024 연말정산", "2025 인턴 지원", "헬스 일정", NEWS),
  days: inOrder([...REST, ...DAYS], "삭제한 소개 초안", "이벤트 페이지", "책상 조명 고르기", "예전 협력사 목록", "리스본 항공권 예약", "2024 연말정산", "2025 인턴 지원",
    "여름옷 정리하기", "헬스 일정", "베란다 정리", "자전거 바퀴 갈기", NEWS),
};
/** What a variant has beside `rest`, every item by its title. */
const ADDED: Record<Variant, string[]> = {
  rest: [],
  long: LONG.flatMap(([, , outline]) => outline.split("\n").map((line) => line.trim().replace(/ \{.*$/, ""))),
  "sep-child": ["인테리어 업체에 메일"],
  "parent-arch": ["2025 인턴 지원", "포트폴리오 링크 보내기"],
  days: ["여름옷 정리하기", "자전거 바퀴 갈기", "베란다 정리", "선반 주문하기", "화분 옮기기"],
};

// ---------------------------------------------------------------------------------------------

const claims = (u: TestUser) => JSON.stringify({ role: "authenticated", sub: u.id, is_anonymous: true });
/** One committed transaction as a role, as PostgREST runs a call. */
async function committed<T>(role: "authenticated" | "service_role", u: TestUser | null, fn: (db: Client) => Promise<T>): Promise<T> {
  const db = await connect();
  try {
    await db.query("begin");
    if (u) await db.query("select set_config('request.jwt.claims', $1, true)", [claims(u)]);
    await db.query(`set local role ${role}`);
    const result = await fn(db);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    await db.end();
  }
}
async function rows<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await connect();
  try {
    return (await db.query(text, params)).rows as T[];
  } finally {
    await db.end();
  }
}
/** A guest as the app makes one: an anonymous user whose first entry copies the demo seed. */
async function guest(label: string, { entered = true } = {}): Promise<TestUser> {
  const u = await createTestUser(label);
  await rows("update auth.users set is_anonymous = true where id = $1", [u.id]);
  if (entered) await committed("authenticated", u, (db) => db.query("select public.ensure_account('[]')"));
  return u;
}
const seedAs = (u: { id: string | null }, variant: string | null) =>
  committed("service_role", null, (db) => db.query("select dev.seed_board_items($1, $2)", [u.id, variant]));

const itemsOf = async (u: TestUser) =>
  (await rows<{ r: Item }>("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1", [u.id])).map(({ r }) => r);

async function read(u: TestUser, before: Item[]): Promise<Account> {
  const items = await itemsOf(u);
  const steps: Account["steps"] = new Map();
  for (const s of await rows<{ parent_id: string; title: string; status: string }>('select parent_id, title, status from app.chunks where user_id = $1 order by parent_id, "order"', [u.id]))
    steps.set(s.parent_id, [...(steps.get(s.parent_id) ?? []), s]);
  const ideaRows: Account["ideaRows"] = new Map();
  for (const s of await rows<{ scratch_bit_id: string; content: string }>('select scratch_bit_id, content from app.scratch_breakdowns where user_id = $1 order by scratch_bit_id, "order"', [u.id]))
    ideaRows.set(s.scratch_bit_id, [...(ideaRows.get(s.scratch_bit_id) ?? []), s.content]);
  const newest = Math.max(...items.map((i) => i.deleted_at ?? 0));
  return {
    at: newest + 20 * 60_000, items, nodes: items.filter((i) => i.level !== undefined), bits: items.filter((i) => i.level === undefined),
    byId: new Map(items.map((i) => [i.id, i])), steps, ideaRows, before: new Map(before.map((i) => [i.id, i])),
  };
}

const users = {} as Record<Variant, TestUser>;
const accounts = {} as Record<Variant, Account>;
beforeAll(async () => {
  for (const variant of VARIANTS) {
    const u = await guest(`board-${variant}`);
    const before = await itemsOf(u);
    await seedAs(u, variant);
    users[variant] = u;
    accounts[variant] = await read(u, before);
  }
}, 60_000);

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const inside = (a: Account, parent: string, which: (i: Item) => boolean) => {
  const sorted = (list: Item[]) => list.filter((i) => i.parent_id === parent && which(i)).sort((p, q) => p.y - q.y || p.x - q.x);
  return [...sorted(a.nodes), ...sorted(a.bits)];
};
function outline(a: Account, i: Item, which: (i: Item) => boolean, due: (ms: number) => string, indent = ""): string {
  const isNode = i.level !== undefined;
  const line = [
    i.title,
    isNode ? `{${i.icon} ${PROJECT_COLORS.indexOf(i.color!)}}` : "",
    i.priority === "high" ? "!" : "",
    i.deadline === null ? "" : `~${due(i.deadline)}`,
    i.status === "complete" ? "✓" : "",
  ].filter(Boolean).join(" ");
  const parts = [...(a.steps.get(i.id) ?? []).map((s) => `${s.title}${s.status === "complete" ? " ✓" : ""}`), ...(a.ideaRows.get(i.id) ?? [])];
  return [`${indent}${line}${parts.length > 0 ? `: ${parts.join(" / ")}` : ""}`, ...inside(a, i.id, which).map((c) => outline(a, c, which, due, `${indent}  `))].join("\n");
}
/** Where an item stands, as the screens will say it: a project that came to Trash from the Archive in the Archive, a cover by what is above it. */
function placeOf(a: Account, i: Item): string {
  const way: string[] = [];
  let top = i;
  for (let at = a.byId.get(i.parent_id ?? ""); at; at = a.byId.get(at.parent_id ?? "")) {
    if (at.system_role === "inbox") return "아이디어";
    way.unshift(at.title);
    top = at;
  }
  const isInArchive = top === i ? i.archived_at !== null && i.deleted_at !== null : top.archived_at !== null;
  return [isInArchive ? "아카이브" : "홈", ...way].join(" › ");
}
const descendants = (a: Account, i: Item): Item[] => a.items.filter((c) => c.parent_id === i.id).flatMap((c) => [c, ...descendants(a, c)]);
const coversOf = (a: Account) =>
  a.nodes.filter((n) => n.archived_at !== null && n.deleted_at === null && (a.byId.get(n.parent_id ?? "")?.archived_at ?? null) === null)
    .sort((p, q) => q.archived_at! - p.archived_at!);
const trashOf = (a: Account) =>
  a.items.filter((i) => i.deleted_at !== null && (a.byId.get(i.parent_id ?? "")?.deleted_at ?? null) === null).sort((p, q) => q.deleted_at! - p.deleted_at!);

/** Phase 74's rule: local calendar days to the day it goes; a project waits for a task directly in it. `clock`: the local time of the seeding. */
function daysLeft(a: Account, i: Item, clock: number, later = 0): number {
  const last = Math.max(i.deleted_at!, ...a.bits.filter((b) => b.parent_id === i.id).map((b) => b.deleted_at ?? 0));
  const localDay = (ms: number) => Math.floor((ms - a.at + clock) / DAY);
  return localDay(last + 30 * DAY) - localDay(a.at + later);
}
/** Today's rule (`trash-group.tsx`). */
const daysShownToday = (a: Account, i: Item, later = 0) => Math.max(0, Math.ceil((i.deleted_at! + 30 * DAY - a.at - later) / DAY));

describe("the Archive", () => {
  const due = (ms: number) => isoDay(ms).slice(5);
  it.each(VARIANTS)("%s: the board's covers with their days, places and everything inside", (variant) => {
    const a = accounts[variant];
    const covers = coversOf(a).filter((c) => !(variant === "parent-arch" && c.title === "2025 인턴 지원"));
    expect(covers.map((c) => [isoDay(c.archived_at!), placeOf(a, c), outline(a, c, () => true, due)])).toEqual(COVERS);
    expect(coversOf(a)).toHaveLength(variant === "parent-arch" ? 11 : 10);
    expect(covers.map((c) => {
      const all = descendants(a, c);
      const bits = all.filter((i) => i.level === undefined);
      return [all.length - bits.length, bits.length, bits.every((b) => b.status === "complete")];
    })).toEqual(COVER_COUNTS);
  });

  it("every cover was archived in one moment, its days are on that day from UTC-11 to UTC+12, in the years 2026 and 2024", () => {
    const a = accounts.rest;
    for (const c of coversOf(a)) {
      const all = [c, ...descendants(a, c)];
      expect(new Set(all.map((i) => i.archived_at)).size, c.title).toBe(1);
      for (const i of all) {
        for (const ms of [i.archived_at!, ...(i.deadline === null ? [] : [i.deadline])]) {
          expect([isoDay(ms - 11 * HOUR), isoDay(ms + 12 * HOUR)], i.title).toEqual([isoDay(ms), isoDay(ms)]);
        }
        if (i.level === undefined && i.deadline !== null) expect(i.mtime, i.title).toBe(i.deadline);
        expect(i.created_at <= i.mtime && i.mtime <= i.archived_at!, i.title).toBe(true);
      }
    }
    expect([...new Set(coversOf(a).map((c) => isoDay(c.archived_at!).slice(0, 4)))]).toEqual(["2026", "2024"]);
  });

  it("the board's four searches find what they find there", () => {
    const a = accounts.rest;
    const found = (word: string) => coversOf(a).filter((c) =>
      [c, ...descendants(a, c)].some((i) => [i.title, ...(a.steps.get(i.id) ?? []).map((s) => s.title)].some((t) => t.includes(word)))).map((c) => c.title);
    expect([found("계약"), found("수압"), found("이사"), found("등대")]).toEqual([["집 구하기", "2024 이사"], ["집 구하기"], ["집 구하기", "2024 이사"], []]);
  });
});

describe("the Trash", () => {
  it.each(VARIANTS)("%s: the board's rows in its order, with their days left, places and everything inside", (variant) => {
    const a = accounts[variant];
    const due = (ms: number) => String((ms - a.at) / DAY);
    const read = (clock: number, later = 0) => trashOf(a).map((i) => [daysLeft(a, i, clock, later), placeOf(a, i), outline(a, i, (c) => c.deleted_at !== null, due)]);
    // A guest is opened where the seeding is in the hour after noon; a run may take nine hours.
    for (const [clock, later] of [[12 * HOUR, 0], [13 * HOUR - 1, 0], [12 * HOUR, 9 * HOUR], [13 * HOUR - 1, 9 * HOUR]]) expect(read(clock, later)).toEqual(TRASH[variant]);
    // Today's screen says the same, but for the two that the plan names.
    const today = TRASH[variant].map((row) => (titleOf(row) === NEWS ? 1 : titleOf(row) === "베란다 정리" ? 2 : row[0]));
    for (const later of [0, 9 * HOUR]) expect(trashOf(a).map((i) => daysShownToday(a, i, later))).toEqual(today);
  });

  it("only 인테리어 업체에 메일 went earlier than its project, 27 days left, and only 화분 옮기기 later", () => {
    const apart = (variant: Variant) => accounts[variant].items.filter((i) => {
      const over = accounts[variant].byId.get(i.parent_id ?? "");
      return i.deleted_at !== null && over?.deleted_at != null && over.deleted_at !== i.deleted_at;
    });
    expect(VARIANTS.map((v) => apart(v).map((i) => i.title))).toEqual([[], [], ["인테리어 업체에 메일"], [], ["화분 옮기기"]]);
    const a = accounts["sep-child"];
    expect(daysLeft(a, apart("sep-child")[0], 12 * HOUR)).toBe(27);
    expect(daysLeft(accounts.days, apart("days")[0], 12 * HOUR)).toBe(30);
  });

  it.each(VARIANTS)("%s: the cleanup at the app's start deletes nothing, now or nine hours later, and every row can be restored", async (variant) => {
    const u = users[variant];
    await withActor({ role: "authenticated", userId: u.id }, async (db, owner) => {
      for (const later of [0, 9 * HOUR]) {
        await owner(async () => {
          for (const table of ["nodes", "bits"]) await db.query(`update app.${table} set deleted_at = deleted_at - $2 where user_id = $1 and deleted_at is not null`, [u.id, later]);
        });
        const { rows: [{ e }] } = await db.query("select public.cleanup_expired_trash() as e");
        expect([e.status, e.result]).toEqual(["applied", { nodes: 0, bits: 0 }]);
      }
    });
    await withActor({ role: "authenticated", userId: u.id }, async (db) => {
      for (const i of trashOf(accounts[variant])) {
        const { rows: [{ e }] } = await db.query(`select public.${i.level === undefined ? "restore_bit" : "restore_node"}($1) as e`, [i.id]);
        expect(e.status, i.title).toBe("applied");
      }
      await sound(db);
    });
  });
});

describe("the account around them", () => {
  it.each(VARIANTS)("%s: no item out of sight, no cell used twice, the idea on its own cell", async (variant) => {
    const a = accounts[variant];
    await withActor({ role: "authenticated", userId: users[variant].id }, (db) => sound(db));
    const inbox = a.nodes.find((n) => n.system_role === "inbox")!.id;
    const placed = a.items.filter((i) => !i.system_role && i.parent_id !== inbox);
    const cells = placed.map((i) => `${i.parent_id} ${i.x},${i.y}`);
    expect(cells.filter((c, n) => cells.indexOf(c) !== n)).toEqual([]);
    for (const i of placed.filter((one) => !a.before.has(one.id))) {
      expect(i.x >= 3 || i.y >= 2, i.title).toBe(true);
      expect(i.level ?? 0, i.title).toBe(i.level === undefined ? 0 : i.parent_id === null ? 0 : a.byId.get(i.parent_id)!.level! + 1);
      expect(i.archived_at === null && i.deleted_at === null, i.title).toBe(false);
    }
    const idea = a.bits.find((b) => b.title === "책상 조명 고르기")!;
    const written = await rows<{ created_at: string }>('select created_at from app.scratch_breakdowns where scratch_bit_id = $1 order by "order"', [idea.id]);
    expect(written.map((r, n) => Number(r.created_at) - idea.created_at - (n + 1) * 60_000)).toEqual([0, 0, 0, 0]);
    expect([idea.x, idea.y, idea.icon]).toEqual([0, 0, a.bits.find((b) => b.parent_id === inbox && a.before.has(b.id))!.icon]);
  });

  it.each(VARIANTS)("%s: of the demo seed only 삭제한 소개 초안 and 집 구하기 change, and only in their times", (variant) => {
    const a = accounts[variant];
    const hunt = a.nodes.find((n) => n.title === "집 구하기")!;
    const moved = new Set([hunt, ...descendants(a, hunt)].map((i) => i.id));
    const shift = hunt.archived_at! - a.before.get(hunt.id)!.archived_at!;
    for (const was of a.before.values()) {
      const expected = moved.has(was.id)
        ? { ...was, archived_at: was.archived_at! + shift, deadline: was.deadline! + shift, mtime: was.mtime + shift, created_at: was.created_at + shift }
        : was.title === "삭제한 소개 초안" ? { ...was, deleted_at: a.at - 20 * 60_000 } : was;
      expect(a.byId.get(was.id)).toEqual(expected);
    }
  });

  it.each(VARIANTS.slice(1))("%s is `rest` with its own addition alone", (variant) => {
    const signs = (v: Variant) => {
      const a = accounts[v];
      const ago = (ms: number | null) => (ms === null ? null : a.at - ms);
      return a.items.filter((i) => !a.before.has(i.id)).map((i) => JSON.stringify([
        i.title, placeOf(a, i), i.x, i.y, i.icon, i.color, i.status, i.priority, ago(i.deleted_at),
        i.archived_at !== null && i.deleted_at === null && i.title !== "2025 인턴 지원" ? isoDay(i.archived_at) : ago(i.archived_at),
        i.deadline !== null && i.archived_at !== null ? isoDay(i.deadline) : ago(i.deadline), a.steps.get(i.id)?.map((s) => [s.title, s.status]), a.ideaRows.get(i.id),
      ])).sort();
    };
    const left = signs(variant);
    for (const one of signs("rest")) {
      const at = left.indexOf(one);
      expect(at, one).toBeGreaterThanOrEqual(0);
      left.splice(at, 1);
    }
    expect(left.map((one) => JSON.parse(one)[0] as string).sort()).toEqual([...ADDED[variant]].sort());
  });
});

describe("who may call it, and for whom", () => {
  it("is refused to every client role; service_role alone executes it, and none of its helpers", async () => {
    const may = await rows<{ proname: string; role: string }>(
      `select p.proname, r.rolname as role from pg_proc p cross join (values ('anon'), ('authenticated'), ('service_role')) r(rolname)
        where p.pronamespace = 'dev'::regnamespace and p.proname in ('seed_board_items', 'put_board_item', 'board_items', 'board_day', 'is_guest')
          and has_function_privilege(r.rolname, p.oid, 'execute')`);
    expect(may).toEqual([{ proname: "seed_board_items", role: "service_role" }]);
    for (const role of ["anon", "authenticated"] as const) {
      await withActor({ role, userId: role === "anon" ? undefined : users.rest.id }, async (db) => {
        expect(await expectDbError(() => db.query("select dev.seed_board_items($1, 'rest')", [users.rest.id]))).toBe("42501");
      });
    }
    const shape = await rows<{ proname: string; owner: string; config: string[] }>(
      `select proname, pg_get_userbyid(proowner) as owner, proconfig as config from pg_proc
        where pronamespace = 'dev'::regnamespace and proname in ('seed_board_items', 'put_board_item', 'board_items', 'board_day', 'is_guest') order by 1`);
    expect(shape.map((s) => [s.proname, s.owner])).toEqual([["board_day", "griddo_writer"], ["board_items", "griddo_writer"], ["is_guest", "postgres"], ["put_board_item", "griddo_writer"], ["seed_board_items", "griddo_writer"]]);
    for (const s of shape) expect(s.config, s.proname).toEqual(['search_path=""']);
  });

  it("refuses a signed-in account, nobody, an unknown variant, a guest without the seed and a second call, and writes nothing", async () => {
    const real = await createTestUser("board-real");
    await committed("authenticated", real, (db) => db.query("select public.ensure_account('[]')"));
    const bare = await guest("board-bare", { entered: false });
    const fresh = await guest("board-fresh");
    const second = users.rest;
    for (const [u, variant, code] of [
      [real, "rest", "42501"], [{ id: null }, "rest", "42501"], [{ id: randomUUID() }, "rest", "42501"], [fresh, "nope", "22023"], [fresh, null, "22023"], [fresh, "", "22023"],
      [bare, "rest", "55000"], [second, "rest", "55000"], [second, "long", "55000"],
    ] as const) {
      const was = u.id === null ? [] : await itemsOf(u as TestUser);
      expect(await expectDbError(() => seedAs(u, variant)), `${u.id} ${variant}`).toBe(code);
      if (u.id !== null) expect(await itemsOf(u as TestUser)).toEqual(was);
    }
    // A guest that is there already is as it was while another one is seeded.
    const was = await itemsOf(fresh);
    await seedAs(await guest("board-other"), "long");
    expect(await itemsOf(fresh)).toEqual(was);
  });

  it("nothing outside the local fixture refers to the dev schema: no function, no scheduled job, no policy, no code of the app or of an Edge Function", async () => {
    expect(await rows(
      `select p.oid::regprocedure::text as what from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname in ('public', 'app', 'internal') and p.prosrc ~* '\\mdev\\.'
       union all select jobname from cron.job where command ~* '\\mdev\\.'
       union all select policyname from pg_policies where schemaname <> 'dev' and (coalesce(qual, '') || coalesce(with_check, '')) ~* '\\mdev\\.'`)).toEqual([]);
    const names = (await rows<{ proname: string }>("select distinct proname from pg_proc where pronamespace = 'dev'::regnamespace")).map((r) => r.proname);
    expect(names).toContain("seed_board_items");
    let found = "";
    try {
      found = execFileSync("git", ["grep", "-lE", `(^|[^a-z_.])dev[.](${names.join("|")})[(]|rpc/(${names.join("|")})|Content-Profile`, "--", "src", "supabase/functions", "supabase/migrations", ":!*.test.ts", ":!*.test.tsx"], { encoding: "utf8" });
    } catch (error) {
      if ((error as { status?: number }).status !== 1) throw error; // 1: nothing found
    }
    expect(found).toBe("");
  });
});
