"use client";

import {
  createContext, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { useAppSelector } from "@/lib/store/hooks";
import { loadLevels, loadManifest } from "./loader";
import type { ContentManifest, Language, Level, LevelContent } from "./types";
import { LEVELS } from "./types";
import { useLanguage } from "@/lib/language-context";
import {
  buildItems, indexItems, kanaDeckItems, type ReviewItem,
} from "@/lib/srs/decks";
import { cardMatchesLanguage, getSrsSettingsForLang } from "@/lib/language-utils";

/**
 * Loads the JLPT levels the learner has switched on, and exposes the cards
 * built from them.
 *
 * Content is fetched, not bundled, so `items` starts as kana only — 104 cards
 * that are always available — and grows as levels arrive. Consumers get a
 * `ready` flag rather than a suspended tree, because a beginner should be able
 * to start hiragana immediately without waiting on N1 vocabulary.
 *
 * Levels already in progress are always loaded, even if the learner has since
 * narrowed their scope: otherwise their scheduled cards would vanish from the
 * queue and the review history would point at items that no longer resolve.
 */

interface ContentValue {
  items: ReviewItem[];
  byId: Map<string, ReviewItem>;
  levels: LevelContent[];
  manifest: ContentManifest | null;
  ready: boolean;
  loading: boolean;
  error: string | null;
  /** Force-load levels beyond the current scope (used by the study pages). */
  request: (levels: Level[]) => void;
}

const Ctx = createContext<ContentValue | null>(null);

const KANA_ONLY = kanaDeckItems();

export function ContentProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const srsState = useAppSelector((s) => s.srs);
  const cards = srsState?.cards;
  const settingsLevels = useMemo(
    () =>
      srsState
        ? getSrsSettingsForLang(srsState, language).levels
        : (["N5"] as Level[]),
    [srsState, language],
  );

  // Pair loaded content with the language it was fetched for so switching
  // languages never exposes the previous language's words while fetching.
  const [loadedState, setLoadedState] = useState<{
    lang: Language | null;
    levels: LevelContent[];
  }>({ lang: null, levels: [] });
  const [manifestState, setManifestState] = useState<{
    lang: Language | null;
    manifest: ContentManifest | null;
  }>({ lang: null, manifest: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [extra, setExtra] = useState<Partial<Record<Language, Level[]>>>({});

  // Which levels must be present: the chosen scope for THIS language, plus any
  // level the learner already has cards in for THIS language, plus page extras.
  const wanted = useMemo(() => {
    const set = new Set<Level>(settingsLevels);
    for (const l of extra[language] ?? []) set.add(l);
    for (const id of Object.keys(cards ?? {})) {
      if (!cardMatchesLanguage(id, language)) continue;
      if (!id.startsWith("kana:")) { LEVELS.forEach((l) => set.add(l)); break; }
    }
    return LEVELS.filter((l) => set.has(l));
  }, [settingsLevels, extra, cards, language]);

  const key = `${language}:${wanted.join(",")}`;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    Promise.all([loadLevels(wanted, language), loadManifest(language).catch(() => null)])
      .then(([levels, m]) => {
        if (!alive) return;
        setLoadedState({ lang: language, levels });
        setManifestState({ lang: language, manifest: m });
        setLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Could not load study content.");
        setLoading(false);
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const value = useMemo<ContentValue>(() => {
    const activeLoaded = loadedState.lang === language ? loadedState.levels : [];
    const activeManifest = manifestState.lang === language ? manifestState.manifest : null;
    const items = activeLoaded.length
      ? buildItems(activeLoaded, language)
      : language === "ja"
        ? KANA_ONLY
        : [];
    return {
      items,
      byId: indexItems(items),
      levels: activeLoaded,
      manifest: activeManifest,
      ready: activeLoaded.length > 0,
      loading: loading || loadedState.lang !== language,
      error,
      request: (ls: Level[]) =>
        setExtra((prev) => {
          const cur = prev[language] ?? [];
          const next = [...new Set([...cur, ...ls])];
          if (next.length === cur.length) return prev;
          return { ...prev, [language]: next };
        }),
    };
  }, [loadedState, manifestState, loading, error, language]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent(): ContentValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useContent must be used inside <ContentProvider>");
  return v;
}

/** Ensure specific levels are loaded — for pages that browse beyond scope. */
export function useRequestLevels(levels: Level[]) {
  const { request } = useContent();
  const key = levels.join(",");
  useEffect(() => {
    if (levels.length) request(levels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
