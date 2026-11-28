import type { Language } from "@/lib/content/types";
import type { SrsCard } from "@/lib/srs/scheduler";

export interface CrossLinkTerm {
  w: string;
  r?: string;
  m: string;
  id: string;
}

export interface CrossLinkEntry {
  concept: string;
  ja?: CrossLinkTerm;
  es?: CrossLinkTerm;
  fr?: CrossLinkTerm;
  it?: CrossLinkTerm;
}

export interface CrossLinksIndex {
  generated: string;
  entries: CrossLinkEntry[];
  /** Lookup: `<lang>:<normalized_word>` -> index in `entries` */
  byWord: Record<string, number>;
}

let cachedPromise: Promise<CrossLinksIndex> | null = null;

export function loadCrossLinks(): Promise<CrossLinksIndex> {
  if (cachedPromise) return cachedPromise;
  cachedPromise = fetch("/data/cross-links.json")
    .then((r) => {
      if (!r.ok) throw new Error(`cross-links: ${r.status}`);
      return r.json() as Promise<CrossLinksIndex>;
    })
    .catch((e) => {
      cachedPromise = null;
      throw e;
    });
  return cachedPromise;
}

export function normalizeLookupWord(word: string): string {
  return word.trim().toLowerCase();
}

export function normalizeLookupConcept(meaning: string): string {
  return meaning
    .split(",")[0]
    .split(";")[0]
    .split("(")[0]
    .trim()
    .toLowerCase();
}

export interface RelatedWord {
  lang: Language;
  term: CrossLinkTerm;
  knownInSrs: boolean;
}

/**
 * Find equivalent words in the other 3 languages for a given word/meaning,
 * plus whether the learner has already studied or established that word in SRS.
 */
export function findRelatedWords(
  index: CrossLinksIndex | null,
  word: string,
  meaning: string,
  currentLang: Language,
  cards?: Record<string, SrsCard>,
): RelatedWord[] {
  if (!index) return [];
  const key = `${currentLang}:${normalizeLookupWord(word)}`;
  let entryIdx = index.byWord[key];

  if (entryIdx === undefined && meaning) {
    const concept = normalizeLookupConcept(meaning);
    entryIdx = index.entries.findIndex((e) => e.concept === concept);
  }
  if (entryIdx === undefined || entryIdx < 0) return [];

  const entry = index.entries[entryIdx];
  if (!entry) return [];

  const others: Language[] = (["es", "fr", "it", "ja"] as Language[]).filter(
    (l) => l !== currentLang,
  );

  const out: RelatedWord[] = [];
  for (const lang of others) {
    const term = entry[lang];
    if (!term) continue;
    const card = cards?.[`${term.id}:meaning`];
    const knownInSrs = Boolean(
      card && (card.phase === "review" || card.reps >= 1),
    );
    out.push({ lang, term, knownInSrs });
  }
  return out;
}
