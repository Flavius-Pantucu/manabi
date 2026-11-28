import type { Language, Level } from "@/lib/content/types";
import type { ReviewLogEntry, SrsCard } from "@/lib/srs/scheduler";

export const LANGUAGES: Language[] = ["es", "fr", "it", "ja"];

export interface LanguageMeta {
  id: Language;
  label: string;
  nativeLabel: string;
  flag: string;
  speechLang: string;
  completionGreeting: string;
  sampleAudio: string;
}

export const LANGUAGE_META: Record<Language, LanguageMeta> = {
  es: {
    id: "es",
    label: "Spanish",
    nativeLabel: "Español",
    flag: "🇪🇸",
    speechLang: "es-ES",
    completionGreeting: "¡Buen trabajo!",
    sampleAudio: "Hola, estoy aprendiendo español.",
  },
  fr: {
    id: "fr",
    label: "French",
    nativeLabel: "Français",
    flag: "🇫🇷",
    speechLang: "fr-FR",
    completionGreeting: "Beau travail !",
    sampleAudio: "Bonjour, j'apprends le français.",
  },
  it: {
    id: "it",
    label: "Italian",
    nativeLabel: "Italiano",
    flag: "🇮🇹",
    speechLang: "it-IT",
    completionGreeting: "Ottimo lavoro!",
    sampleAudio: "Ciao, sto imparando l'italiano.",
  },
  ja: {
    id: "ja",
    label: "Japanese",
    nativeLabel: "日本語",
    flag: "🇯🇵",
    speechLang: "ja-JP",
    completionGreeting: "お疲れさま",
    sampleAudio: "こんにちは。日本語を勉強しています。",
  },
};

/** Determine which language a cardId or review log entry belongs to. */
export function cardLanguage(cardId: string): Language {
  if (cardId.startsWith("es:")) return "es";
  if (cardId.startsWith("fr:")) return "fr";
  if (cardId.startsWith("it:")) return "it";
  return "ja";
}

export function cardMatchesLanguage(cardId: string, lang: Language): boolean {
  return cardLanguage(cardId) === lang;
}

export interface SrsLangSettings {
  newPerDay: number;
  maxReviewsPerDay: number;
  disabledDecks: string[];
  levels: Level[];
}

export const DEFAULT_LANG_SETTINGS: SrsLangSettings = {
  newPerDay: 10,
  maxReviewsPerDay: 120,
  disabledDecks: [],
  levels: ["N5"],
};

export interface SrsLikeState {
  cards: Record<string, SrsCard>;
  log: ReviewLogEntry[];
  daily: Record<string, { reviews: number; newCards: number; correct: number }>;
  settings: {
    newPerDay: number;
    maxReviewsPerDay: number;
    disabledDecks: string[];
    levels: string[];
  };
  settingsByLang?: Partial<Record<Language, Partial<SrsLangSettings>>>;
}

/**
 * Resolve SRS settings for a specific language, falling back to `state.settings`
 * for accounts that have not yet customized per-language preferences.
 */
export function getSrsSettingsForLang(
  state: SrsLikeState,
  lang?: Language,
): SrsLangSettings {
  const base: SrsLangSettings = {
    newPerDay: state.settings?.newPerDay ?? DEFAULT_LANG_SETTINGS.newPerDay,
    maxReviewsPerDay:
      state.settings?.maxReviewsPerDay ?? DEFAULT_LANG_SETTINGS.maxReviewsPerDay,
    disabledDecks: Array.isArray(state.settings?.disabledDecks)
      ? state.settings.disabledDecks
      : [],
    levels:
      Array.isArray(state.settings?.levels) && state.settings.levels.length
        ? (state.settings.levels as Level[])
        : ["N5"],
  };

  if (!lang) return base;
  const scoped = state.settingsByLang?.[lang];
  if (!scoped) return base;

  return {
    newPerDay: scoped.newPerDay ?? base.newPerDay,
    maxReviewsPerDay: scoped.maxReviewsPerDay ?? base.maxReviewsPerDay,
    disabledDecks: Array.isArray(scoped.disabledDecks)
      ? scoped.disabledDecks
      : base.disabledDecks,
    levels:
      Array.isArray(scoped.levels) && scoped.levels.length
        ? scoped.levels
        : base.levels,
  };
}

const dayKey = (now: number) => new Date(now).toISOString().slice(0, 10);

/**
 * Per-language daily counters computed from the review log so studying Spanish
 * never burns French or Japanese daily caps.
 */
export function getDailyStatsForLang(
  state: SrsLikeState,
  lang?: Language,
  now = Date.now(),
): { reviews: number; newCards: number; correct: number } {
  const today = dayKey(now);
  if (!lang) {
    return state.daily?.[today] ?? { reviews: 0, newCards: 0, correct: 0 };
  }

  let reviews = 0;
  let newCards = 0;
  let correct = 0;
  for (const entry of state.log ?? []) {
    if (!cardMatchesLanguage(entry.id, lang)) continue;
    if (dayKey(entry.at) !== today) continue;
    reviews++;
    if (entry.phase === "new") newCards++;
    if (entry.grade > 1) correct++;
  }
  return { reviews, newCards, correct };
}
