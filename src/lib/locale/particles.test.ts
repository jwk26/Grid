import { describe, expect, it } from "vitest";
import { particle, quoted, type ParticleKind } from "./particles";

describe("particle", () => {
  const cases: Array<[string, ParticleKind, string]> = [
    // Hangul with a final consonant
    ["캠핑", "을/를", "을"],
    ["캠핑", "이/가", "이"],
    ["캠핑", "은/는", "은"],
    ["캠핑", "과/와", "과"],
    ["캠핑", "으로/로", "으로"],
    // Hangul without a final consonant
    ["세금 신고", "을/를", "를"],
    ["세금 신고", "이/가", "가"],
    ["세금 신고", "은/는", "는"],
    ["세금 신고", "과/와", "와"],
    ["세금 신고", "으로/로", "로"],
    // ㄹ final takes 로, other particles follow the final consonant
    ["서울", "으로/로", "로"],
    ["서울", "을/를", "을"],
    // first and last syllables of the block
    ["가", "을/를", "를"],
    ["힣", "을/를", "을"],
    // Latin, digit and symbol endings take the paired form
    ["Grid", "을/를", "을(를)"],
    ["2025", "을/를", "을(를)"],
    ["캠핑!", "을/를", "을(를)"],
    ["캠핑 (2)", "이/가", "이(가)"],
    ["Grid", "은/는", "은(는)"],
    ["Grid", "과/와", "과(와)"],
    ["Grid", "으로/로", "(으)로"],
    // a lone jamo is not a syllable
    ["ㅋ", "을/를", "을(를)"],
  ];

  it.each(cases)("%s + %s → %s", (name, kind, expected) => {
    expect(particle(name, kind)).toBe(expected);
  });

  it("reads the last character of the trimmed name", () => {
    expect(particle("캠핑  ", "을/를")).toBe("을");
    expect(particle("   ", "을/를")).toBe("을(를)");
    expect(particle("", "을/를")).toBe("을(를)");
  });
});

describe("quoted", () => {
  it("quotes the name and adds its particle", () => {
    expect(quoted("캠핑", "을/를")).toBe("'캠핑'을");
    expect(quoted("세금 신고", "을/를")).toBe("'세금 신고'를");
    expect(quoted("Grid", "을/를")).toBe("'Grid'을(를)");
    expect(quoted("2025", "을/를")).toBe("'2025'을(를)");
  });
});
