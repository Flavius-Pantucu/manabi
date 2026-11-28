"use client";

import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  gradeCard,
  enrollCards,
  buryCard,
  resetCard,
  setSrsSettings,
  toggleDeck,
  toggleLevel,
  type SrsState,
} from "@/lib/store/features/srs-slice";
import {
  buildQueue,
  queueStats,
  forecast,
  maturityBreakdown,
  trueRetention,
  leeches,
  cardFor,
} from "@/lib/srs/queue";
import type { DeckId } from "@/lib/srs/decks";
import { useContent } from "@/lib/content/provider";
import { useLanguage } from "@/lib/language-context";
import { getDailyStatsForLang, getSrsSettingsForLang } from "@/lib/language-utils";
import type { Grade } from "@/lib/srs/scheduler";

const EMPTY: SrsState = {
  cards: {},
  log: [],
  daily: {},
  settings: { newPerDay: 10, maxReviewsPerDay: 120, disabledDecks: [], levels: ["N5"] },
  settingsByLang: {},
};

export function useSrs() {
  const dispatch = useAppDispatch();
  const { language } = useLanguage();
  const raw = useAppSelector((s) => s.srs);
  // Cards come from the content provider, which loads only the levels in
  // scope. Everything below is a pure function of (state, items).
  const { items, byId, ready, loading } = useContent();

  // redux-persist rehydrates asynchronously, so the first render can see a
  // partial slice. Normalising here keeps every consumer from having to guard.
  const state: SrsState = useMemo(
    () => ({
      cards: raw?.cards ?? EMPTY.cards,
      log: raw?.log ?? EMPTY.log,
      daily: raw?.daily ?? EMPTY.daily,
      settings: { ...EMPTY.settings, ...(raw?.settings ?? {}) },
      settingsByLang: raw?.settingsByLang ?? EMPTY.settingsByLang,
    }),
    [raw],
  );

  const langSettings = useMemo(
    () => getSrsSettingsForLang(state, language),
    [state, language],
  );

  const dailyStats = useMemo(
    () => getDailyStatsForLang(state, language),
    [state, language],
  );

  const grade = useCallback(
    (id: string, g: Grade, durationMs?: number) =>
      dispatch(gradeCard({ id, grade: g, durationMs })),
    [dispatch],
  );

  const enroll = useCallback(
    (ids: string[]) => dispatch(enrollCards(ids)),
    [dispatch],
  );

  return {
    state,
    langSettings,
    dailyStats,
    items,
    byId,
    contentReady: ready,
    contentLoading: loading,
    grade,
    enroll,
    bury: useCallback((id: string) => dispatch(buryCard(id)), [dispatch]),
    reset: useCallback((id: string) => dispatch(resetCard(id)), [dispatch]),
    updateSettings: useCallback(
      (s: Partial<SrsState["settings"]>) =>
        dispatch(setSrsSettings({ ...s, language })),
      [dispatch, language],
    ),
    toggleDeckEnabled: useCallback(
      (d: DeckId) => dispatch(toggleDeck({ deck: d, language })),
      [dispatch, language],
    ),
    toggleLevelEnabled: useCallback(
      (lv: string) => dispatch(toggleLevel({ level: lv, language })),
      [dispatch, language],
    ),
    cardFor: useCallback((id: string) => cardFor(state, id), [state]),
    buildQueue: useCallback(
      (opts?: Parameters<typeof buildQueue>[2]) =>
        buildQueue(state, items, { language, ...opts }),
      [state, items, language],
    ),
    stats: useCallback(
      (deck?: DeckId) => queueStats(state, items, Date.now(), deck, language),
      [state, items, language],
    ),
    forecast: useCallback(
      (days?: number) => forecast(state, days, Date.now(), language),
      [state, language],
    ),
    maturity: useCallback(() => maturityBreakdown(state, items), [state, items]),
    retention: useCallback(
      (days?: number) => trueRetention(state, days, Date.now(), language),
      [state, language],
    ),
    leeches: useCallback(
      (n?: number) => leeches(state, byId, n, language),
      [state, byId, language],
    ),
  };
}
