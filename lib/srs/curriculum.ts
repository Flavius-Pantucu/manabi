/**
 * The path through the material.
 *
 * Every record already carried an N5–N1 tag and nothing consumed it, so a
 * beginner and an N3 learner saw the same undifferentiated list. These
 * helpers turn the tag into an actual curriculum: what belongs to a level,
 * how far through it you are, and which level to start at.
 */

import type { DeckId, ReviewItem } from "./decks";
import type { SrsState } from "@/lib/store/features/srs-slice";
import type { Language } from "@/lib/content/types";

export const LEVELS = ["N5", "N4", "N3", "N2", "N1"] as const;
export type Level = (typeof LEVELS)[number];

const CEFR: Record<Level, string> = {
  N5: "A1",
  N4: "A2",
  N3: "B1",
  N2: "B2",
  N1: "C1",
};

export const LEVEL_BLURB: Record<Level, string> = {
  N5: "The foundation: kana, ~100 kanji, everyday words and basic sentence patterns.",
  N4: "Everyday Japanese: ~300 kanji, plain forms, and connected sentences.",
  N3: "The bridge: abstract vocabulary and the grammar that links ideas.",
  N2: "Newspapers and workplace Japanese.",
  N1: "Academic and literary register.",
};

export const CEFR_BLURB: Record<Level, string> = {
  N5: "Breakthrough basics: greetings, survival phrases, present tense, everyday nouns.",
  N4: "Elementary fluency: past tenses, travel, work, and everyday conversations.",
  N3: "Independent intermediate: expressing opinions, conditionals, and subjunctive mood.",
  N2: "Upper-intermediate: workplace, news, nuanced argumentation, and formal writing.",
  N1: "Advanced mastery: literary register, complex discourse markers, subtle idioms.",
};

export interface LevelProgress {
  level: Level;
  total: number;
  started: number;
  known: number;
  /** 0–1, by cards that have reached the review phase. */
  ratio: number;
}

export function levelProgress(state: SrsState, all: ReviewItem[]): LevelProgress[] {
  const items = all.filter((i) => i.level);
  return LEVELS.map((level) => {
    const inLevel = items.filter((i) => i.level === level);
    let started = 0;
    let known = 0;
    for (const i of inLevel) {
      const c = state.cards[i.cardId];
      if (!c || c.phase === "new") continue;
      started++;
      if (c.phase === "review" && c.stability >= 21) known++;
    }
    return {
      level,
      total: inLevel.length,
      started,
      known,
      ratio: inLevel.length ? known / inLevel.length : 0,
    };
  });
}

/** Kana is its own prerequisite step, tracked separately from JLPT levels. */
export function kanaProgress(state: SrsState, all: ReviewItem[]) {
  const items = all.filter(
    (i) => i.deck === "kana-hiragana" || i.deck === "kana-katakana",
  );
  const done = items.filter((i) => {
    const c = state.cards[i.cardId];
    return c && c.phase === "review";
  }).length;
  return { total: items.length, done, ratio: items.length ? done / items.length : 0 };
}

/**
 * What the learner should do next. For Japanese, kana comes first when
 * unstarted/unfinished; for all other languages, jump straight into the active
 * level's guided lesson path.
 */
export function nextStep(
  state: SrsState,
  all: ReviewItem[],
  language: Language = "ja",
): {
  label: string;
  detail: string;
  href: string;
  deck?: DeckId;
} {
  if (language === "ja") {
    const kana = kanaProgress(state, all);
    if (kana.ratio < 0.5) {
      return {
        label: kana.done === 0 ? "Start with hiragana" : "Keep going with kana",
        detail: `${kana.done} of ${kana.total} syllables learned. Everything else assumes these.`,
        href: "/kana",
        deck: "kana-hiragana",
      };
    }
  }
  const prog = levelProgress(state, all);
  const current = prog.find((p) => p.total > 0 && p.ratio < 0.9) ?? prog[0];
  const levelLabel = language === "ja" ? current.level : CEFR[current.level];
  if (current.started === 0) {
    return {
      label: `Start ${levelLabel} Lesson 1`,
      detail: `Begin your guided ${levelLabel} path with bite-sized lessons and audio.`,
      href: "/lesson",
    };
  }
  return {
    label: `Continue ${levelLabel} path`,
    detail: `${current.started} started · ${current.known} of ${current.total} cards established at ${levelLabel}.`,
    href: "/lesson",
  };
}
