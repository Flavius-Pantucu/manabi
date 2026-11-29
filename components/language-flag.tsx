import { cn } from "@/lib/utils";
import type { Language } from "@/lib/content/types";

/**
 * Crisp inline SVG flags so country flags render consistently across all
 * desktop browsers (including Windows, which renders emoji flags as text codes)
 * as well as mobile devices.
 */
export function LanguageFlag({
  lang,
  className,
}: {
  lang: Language;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/15 dark:ring-white/20",
        className,
      )}
    >
      {lang === "es" && (
        <svg viewBox="0 0 24 16" className="h-3.5 w-5.25 block">
          <rect width="24" height="16" fill="#AA151B" />
          <rect y="4" width="24" height="8" fill="#F1BF00" />
          <rect x="5.5" y="5.5" width="3" height="4.5" rx="0.7" fill="#AA151B" />
        </svg>
      )}
      {lang === "fr" && (
        <svg viewBox="0 0 24 16" className="h-3.5 w-5.25 block">
          <rect width="8" height="16" fill="#0055A4" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#EF4135" />
        </svg>
      )}
      {lang === "it" && (
        <svg viewBox="0 0 24 16" className="h-3.5 w-5.25 block">
          <rect width="8" height="16" fill="#009246" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#CE2B37" />
        </svg>
      )}
      {lang === "ja" && (
        <svg viewBox="0 0 24 16" className="h-3.5 w-5.25 block">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
        </svg>
      )}
    </span>
  );
}
