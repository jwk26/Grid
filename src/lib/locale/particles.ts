// The particle after a name the user typed (Korean-first DECISION round ②-가 4; SPEC Copy and
// Localization "Particles"): chosen from the name's last Hangul syllable; a name ending in a Latin
// letter, digit or symbol gets the paired form. The word for the item's kind is dropped by the
// caller's sentence ("'캠핑'을 만들었어요").

export type ParticleKind = "을/를" | "이/가" | "은/는" | "과/와" | "으로/로";

// [after a final consonant, after a vowel, paired form]
const FORMS: Record<ParticleKind, readonly [string, string, string]> = {
  "을/를": ["을", "를", "을(를)"],
  "이/가": ["이", "가", "이(가)"],
  "은/는": ["은", "는", "은(는)"],
  "과/와": ["과", "와", "과(와)"],
  "으로/로": ["으로", "로", "(으)로"],
};

const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const FINALS = 28;
const FINAL_RIEUL = 8;

export function particle(name: string, kind: ParticleKind): string {
  const [afterConsonant, afterVowel, paired] = FORMS[kind];
  const trimmed = name.trimEnd();
  const last = trimmed.codePointAt(trimmed.length - 1);
  if (last === undefined || last < HANGUL_FIRST || last > HANGUL_LAST) return paired;
  const final = (last - HANGUL_FIRST) % FINALS;
  if (final === 0) return afterVowel;
  if (kind === "으로/로" && final === FINAL_RIEUL) return afterVowel;
  return afterConsonant;
}

/** The name in single quotes with its particle: `'캠핑'을`, `'Grid'을(를)`. */
export function quoted(name: string, kind: ParticleKind): string {
  return `'${name}'${particle(name, kind)}`;
}

const KINDS = Object.keys(FORMS) as ParticleKind[];
const NAME_SLOT = "'{이름}'";

/** Settles the paired particle after a bare name slot (`{이름}이(가)`). */
export const settleBareParticle = (template: string, name: string, kind: ParticleKind): string =>
  template.replace(`{이름}${FORMS[kind][2]}`, `{이름}${particle(name, kind)}`);

/** Settles the (으)로 after a place's bare name (`{이름}(으)로`), the second name of a text. */
export const settlePlaceParticle = (template: string, place: string): string => settleBareParticle(template, place, "으로/로");

/**
 * Settles the particle a copy template writes in its paired form after the quoted name slot
 * (`'{이름}'을(를)`), for the name that will fill the slot. The slot itself stays.
 */
export function settleParticle(template: string, name: string): string {
  const at = template.indexOf(NAME_SLOT);
  if (at === -1) return template;
  const end = at + NAME_SLOT.length;
  const kind = KINDS.find((candidate) => template.startsWith(FORMS[candidate][2], end));
  if (kind === undefined) return template;
  return template.slice(0, end) + particle(name, kind) + template.slice(end + FORMS[kind][2].length);
}
