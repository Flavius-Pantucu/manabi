"use client";

import { Globe2, Volume2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { LANGUAGE_META } from "@/lib/language-utils";
import { LanguageFlag } from "@/components/language-flag";
import { speak } from "@/lib/speech";
import type { RelatedWord } from "@/lib/content/cross-links";

export function PolyglotBridgePill({
  related,
  compact = false,
  className,
}: {
  related: RelatedWord[];
  compact?: boolean;
  className?: string;
}) {
  if (related.length === 0) return null;
  const known = related.filter((r) => r.knownInSrs);

  return (
    <div
      className={cn(
        "rounded-lg border border-ai/25 bg-ai/6 px-3 py-2 text-left",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ai">
          <Globe2 className="size-3.5" />
          In other languages
        </span>
        {known.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-matsuba/15 px-2 py-0.5 text-[10px] font-semibold text-matsuba">
            <Sparkles className="size-3" />
            Known in {known.map((k) => LANGUAGE_META[k.lang].label).join(", ")}
          </span>
        )}
      </div>

      <div className={cn("mt-1.5 flex flex-wrap gap-1.5", compact && "mt-1")}>
        {related.map(({ lang, term, knownInSrs }) => {
          const meta = LANGUAGE_META[lang];
          return (
            <button
              key={lang}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                speak(term.w, { lang });
              }}
              title={`Hear "${term.w}" in ${meta.label}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors hover:border-primary hover:bg-accent",
                knownInSrs
                  ? "border-matsuba/40 bg-matsuba/8 text-foreground"
                  : "border-border bg-card text-foreground",
              )}
            >
              <LanguageFlag lang={lang} />
              <span
                lang={lang}
                className={cn("font-medium", lang === "ja" && "font-jp")}
              >
                {term.w}
              </span>
              {term.r && !compact && (
                <span className="text-[11px] text-muted-foreground">
                  ({term.r})
                </span>
              )}
              <Volume2 className="size-3 text-muted-foreground" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
