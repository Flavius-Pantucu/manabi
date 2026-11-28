"use client";

import { useEffect, useState } from "react";
import {
  findRelatedWords,
  loadCrossLinks,
  type CrossLinksIndex,
  type RelatedWord,
} from "@/lib/content/cross-links";
import { useLearning } from "@/lib/learning-context";
import { useLanguage } from "@/lib/language-context";
import { useAppSelector } from "@/lib/store/hooks";

/**
 * Loads the shared cross-language concept index on demand only when the
 * opt-in Polyglot Bridge feature is enabled.
 */
export function useCrossLinks() {
  const { polyglotBridge } = useLearning();
  const { language } = useLanguage();
  const cards = useAppSelector((s) => s.srs?.cards);
  const [index, setIndex] = useState<CrossLinksIndex | null>(null);

  useEffect(() => {
    if (!polyglotBridge || index) return;
    let alive = true;
    loadCrossLinks()
      .then((d) => {
        if (alive) setIndex(d);
      })
      .catch(() => {
        /* non-critical enhancement */
      });
    return () => {
      alive = false;
    };
  }, [polyglotBridge, index]);

  const relatedFor = (word: string, meaning: string): RelatedWord[] => {
    if (!polyglotBridge || !index) return [];
    return findRelatedWords(index, word, meaning, language, cards);
  };

  return { enabled: polyglotBridge, index, relatedFor };
}
