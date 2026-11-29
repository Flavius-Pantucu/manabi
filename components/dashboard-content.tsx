"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Check,
  Clock,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Headphones,
  HelpCircle,
  Languages,
  MessageSquareQuote,
  Minus,
  Plus,
  Shapes,
  Shuffle,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlacementDialog } from "@/components/placement-dialog";
import { SpeakButton } from "@/components/speak-button";
import { PolyglotBridgePill } from "@/components/polyglot-bridge-pill";
import { LanguageFlag } from "@/components/language-flag";
import { useLearning } from "@/lib/learning-context";
import { useAppDispatch } from "@/lib/store/hooks";
import { gradeCard } from "@/lib/store/features/srs-slice";
import { useContent, useRequestLevels } from "@/lib/content/provider";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { useAuthPrompt } from "@/components/app-shell";
import { useSrs } from "@/hooks/use-srs";
import { useCrossLinks } from "@/hooks/use-cross-links";
import { kanaProgress } from "@/lib/srs/curriculum";
import { buildUnitsForLevel } from "@/lib/srs/units";
import { cardMatchesLanguage, LANGUAGE_META } from "@/lib/language-utils";
import { LEVELS, type Level } from "@/lib/content/types";

const practiceShortcuts = [
  {
    label: "Guided Lessons",
    desc: "Step-by-step units with audio",
    href: "/lesson",
    icon: Compass,
    tile: "bg-primary-tint text-primary",
  },
  {
    label: "Listening",
    desc: "Train your ear on phrases",
    href: "/listening",
    icon: Headphones,
    tile: "bg-ai/12 text-ai",
  },
  {
    label: "Reading",
    desc: "Graded stories with glosses",
    href: "/reading",
    icon: FileText,
    tile: "bg-matsuba/12 text-matsuba",
  },
  {
    label: "Phrasebook",
    desc: "Real-world travel situations",
    href: "/phrases",
    icon: MessageSquareQuote,
    tile: "bg-fuji/12 text-fuji",
  },
];

function formatActivityTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function DashboardContent() {
  const { language, formatLevel } = useLanguage();
  const { user } = useAuth();
  const { openLogin } = useAuthPrompt();
  const { levels } = useContent();
  const {
    state,
    langSettings,
    items,
    contentLoading: srsContentLoading,
    stats,
  } = useSrs();

  const dispatch = useAppDispatch();
  const {
    streak,
    learnedToday,
    dailyGoal,
    setDailyGoal,
    quizScores,
    activityLog,
    completedUnits,
    recordStudyEvent,
  } = useLearning();
  const { relatedFor } = useCrossLinks();

  const activeLevel: Level = (langSettings.levels[0] as Level) ?? "N5";
  const [pathLevel, setPathLevel] = useState<Level>(activeLevel);
  useRequestLevels([pathLevel]);

  const [mounted, setMounted] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [placedLevel, setPlacedLevel] = useState<Level | null>(null);

  const [wordIdx, setWordIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gradedFeedback, setGradedFeedback] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setPathLevel(activeLevel);
    setWordIdx(0);
    setRevealed(false);
    setGradedFeedback(null);
    try {
      const saved = localStorage.getItem(`manabi.placement.${language}`) as Level | null;
      setPlacedLevel(saved);
    } catch {
      setPlacedLevel(null);
    }
  }, [language, activeLevel]);

  const meta = LANGUAGE_META[language];

  const pathContent = useMemo(
    () => levels.find((l) => l.level === pathLevel) ?? levels[0],
    [levels, pathLevel],
  );

  const units = useMemo(
    () => buildUnitsForLevel(pathContent, language, state.cards, completedUnits),
    [pathContent, language, state.cards, completedUnits],
  );

  const nextUnit = useMemo(
    () => units.find((u) => !u.completed) ?? units[0] ?? null,
    [units],
  );

  const srsStats = mounted && !srsContentLoading ? stats() : null;
  const dueCount = srsStats ? srsStats.dueLearning + srsStats.dueReview : 0;
  const kana = useMemo(() => kanaProgress(state, items), [state, items]);

  const langCardStats = useMemo(() => {
    let started = 0;
    let established = 0;
    let vocab = 0;
    let verbs = 0;
    let grammar = 0;
    for (const [id, c] of Object.entries(state.cards)) {
      if (!cardMatchesLanguage(id, language) || !c || c.phase === "new") continue;
      started++;
      if (c.phase === "review") established++;
      const clean = id.replace(/^(es|fr|it):/, "");
      if (clean.startsWith("vocab:")) vocab++;
      else if (clean.startsWith("verb:")) verbs++;
      else if (clean.startsWith("grammar:")) grammar++;
    }
    return { started, established, vocab, verbs, grammar };
  }, [state.cards, language]);

  const levelCategories = useMemo(() => {
    const lv = pathContent;
    if (!lv) return [];
    const countDone = (ids: string[]) =>
      ids.filter((id) => {
        const c = state.cards[id];
        return c && c.phase !== "new";
      }).length;

    return [
      {
        label: "Vocabulary",
        progress: countDone(lv.vocab.map((v) => `${v.id}:meaning`)),
        total: lv.vocab.length,
        href: "/vocabulary",
        icon: BookOpen,
      },
      ...(language === "ja"
        ? [
            {
              label: "Kanji",
              progress: countDone(lv.kanji.map((k) => `${k.id}:meaning`)),
              total: lv.kanji.length,
              href: "/kanji",
              icon: Star,
            },
          ]
        : []),
      {
        label: "Verbs",
        progress: countDone(lv.verbs.map((v) => `${v.id}:meaning`)),
        total: lv.verbs.length,
        href: "/verbs",
        icon: Languages,
      },
      {
        label: "Grammar",
        progress: countDone(lv.grammar.map((g) => `${g.id}:meaning`)),
        total: lv.grammar.length,
        href: "/grammar",
        icon: Sparkles,
      },
    ];
  }, [pathContent, state.cards, language]);

  const spotlightPool = useMemo(
    () => (pathContent?.vocab?.length ? pathContent.vocab : levels.flatMap((l) => l.vocab)),
    [pathContent, levels],
  );
  const spotlightWord = spotlightPool.length
    ? spotlightPool[wordIdx % spotlightPool.length]
    : null;
  const spotlightRelated = spotlightWord
    ? relatedFor(spotlightWord.word, spotlightWord.meaning)
    : [];

  const handleNextWord = () => {
    if (!spotlightPool.length) return;
    setWordIdx((i) => (i + 1) % spotlightPool.length);
    setRevealed(false);
    setGradedFeedback(null);
  };

  const handleQuickGrade = (grade: 2 | 4) => {
    if (!spotlightWord) return;
    dispatch(gradeCard({ id: `${spotlightWord.id}:meaning`, grade }));
    recordStudyEvent({
      action:
        grade === 4
          ? `Marked "${spotlightWord.word}" as known`
          : `Queued "${spotlightWord.word}" for review`,
      category: "Vocabulary",
      countDaily: true,
    });
    setGradedFeedback(grade === 4 ? "Marked known" : "Added to review");
    window.setTimeout(() => {
      handleNextWord();
    }, 550);
  };

  const avgScore =
    quizScores.length > 0
      ? Math.round(
          quizScores.reduce((a, b) => a + b.score, 0) / quizScores.length,
        )
      : 0;

  const recentActivities = Array.isArray(activityLog)
    ? activityLog.slice(0, 4)
    : [];

  const completedUnitsCount = Object.keys(completedUnits).filter((k) =>
    k.startsWith(`${language}:`),
  ).length;

  const isBrandNew = mounted && langCardStats.started === 0;
  const needsKanaFirst = language === "ja" && kana.ratio < 0.5;

  return (
    <div className="flex flex-col gap-6">
      {/* ── Welcome & Interactive Daily Goal Header ───────────────────────── */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-e1 sm:flex-row sm:items-center sm:justify-between md:p-6">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
            <LanguageFlag lang={language} />
            <span lang={language} className={language === "ja" ? "font-jp text-foreground" : "text-foreground"}>
              {meta.nativeLabel}
            </span>
            <span className="opacity-50">·</span>
            <Badge variant="secondary" className="px-2 py-0 text-[10px]">
              Current tier: {langSettings.levels.map(formatLevel).join(", ")}
            </Badge>
            {placedLevel && (
              <span className="text-[11px] text-muted-foreground">
                Placement: {formatLevel(placedLevel)}
              </span>
            )}
          </div>
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Your {meta.label} Path
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {/* Interactive Daily goal ring */}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card-muted/60 px-3.5 py-2">
            <div
              className="relative flex size-10 shrink-0 items-center justify-center"
              role="img"
              aria-label={`Daily goal: ${learnedToday} of ${dailyGoal} items`}
            >
              <svg viewBox="0 0 80 80" className="size-full -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  className="text-border"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeDasharray={`${Math.min(learnedToday / dailyGoal, 1) * 213.6} 213.6`}
                  strokeLinecap="round"
                  className="text-primary transition-[stroke-dasharray] duration-(--dur-4) ease-(--ease-out-expo)"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground" data-numeric>
                {learnedToday}/{dailyGoal}
              </p>
              <div className="mt-0.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDailyGoal(Math.max(5, dailyGoal - 5))}
                  aria-label="Decrease daily goal"
                  className="flex size-5 items-center justify-center rounded border border-border bg-card text-muted-foreground hover:text-foreground"
                >
                  <Minus className="size-3" />
                </button>
                <span className="text-[10px] text-muted-foreground">goal</span>
                <button
                  type="button"
                  onClick={() => setDailyGoal(Math.min(50, dailyGoal + 5))}
                  aria-label="Increase daily goal"
                  className="flex size-5 items-center justify-center rounded border border-border bg-card text-muted-foreground hover:text-foreground"
                >
                  <Plus className="size-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Streak */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card-muted/60 px-4 py-2">
            <div className="flex items-center gap-1">
              <Flame className="size-4 text-shu" aria-hidden="true" />
              <span
                data-numeric
                className="text-lg font-semibold leading-none text-foreground"
              >
                {streak}
              </span>
            </div>
            <span className="mt-1 text-[11px] font-medium text-muted-foreground">
              day streak
            </span>
          </div>
        </div>
      </div>

      {/* ── Hero: Today's Recommended Next Action ─────────────────────────── */}
      <Card className="border-primary/35 bg-primary-tint/45">
        <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-e1">
              {dueCount > 0 ? (
                <Zap className="size-5" />
              ) : needsKanaFirst ? (
                <Shapes className="size-5" />
              ) : (
                <Compass className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Today&rsquo;s Next Step
              </p>
              {isBrandNew ? (
                <>
                  <h2 className="mt-0.5 text-lg font-semibold text-foreground">
                    {needsKanaFirst
                      ? "Start with Hiragana (Japanese script)"
                      : `Begin ${formatLevel(pathLevel)} · Unit 1: ${nextUnit?.title ?? "Essentials"}`}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {needsKanaFirst
                      ? "Learn the 46 core syllables first, or jump straight into N5 Lesson 1 if you already read kana."
                      : "Learn 6 words & patterns with audio, then lock them in with a 2-minute practice round."}
                  </p>
                </>
              ) : dueCount > 0 ? (
                <>
                  <h2 className="mt-0.5 text-lg font-semibold text-foreground">
                    Review {dueCount} due card{dueCount === 1 ? "" : "s"} (~
                    {Math.max(1, Math.ceil(dueCount * 0.35))} min)
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Clear your due SRS queue first so memories stick, then continue{" "}
                    {nextUnit ? `Unit ${nextUnit.index}: ${nextUnit.title}` : "your next lesson"}.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-0.5 text-lg font-semibold text-foreground">
                    {nextUnit
                      ? `Continue ${formatLevel(pathLevel)} · Unit ${nextUnit.index}: ${nextUnit.title}`
                      : `All caught up in ${meta.label}!`}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    No overdue reviews right now. Start a 3-minute guided lesson or practice listening &amp; reading.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {dueCount > 0 ? (
              <>
                <Button asChild size="default">
                  <Link href="/review">
                    <Zap className="size-4" /> Start Review ({dueCount})
                  </Link>
                </Button>
                {nextUnit && (
                  <Button asChild size="default" variant="outline">
                    <Link href={`/lesson?level=${pathLevel}&unit=${nextUnit.index}`}>
                      Next Lesson
                    </Link>
                  </Button>
                )}
              </>
            ) : needsKanaFirst ? (
              <>
                <Button asChild size="default">
                  <Link href="/kana">
                    Start Hiragana <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="default" variant="outline">
                  <Link href={`/lesson?level=${pathLevel}&unit=1`}>
                    Unit 1 Lesson
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="default">
                  <Link
                    href={
                      nextUnit
                        ? `/lesson?level=${pathLevel}&unit=${nextUnit.index}`
                        : "/lesson"
                    }
                  >
                    {isBrandNew ? "Start Lesson 1" : "Continue Lesson"}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="default"
                  variant="outline"
                  onClick={() => setPlacementOpen(true)}
                >
                  Placement Check
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Workspace Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Visual Unit Path + Practice + Quick Word Check */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Compass className="size-4 text-primary" />
                  {formatLevel(pathLevel)} Learning Path
                </CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Follow units in order, or take a placement check to skip ahead.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {LEVELS.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setPathLevel(lv)}
                    className={cn(
                      "rounded-md border px-2 py-1 text-xs font-medium transition-colors",
                      pathLevel === lv
                        ? "border-primary bg-primary-tint text-secondary-foreground"
                        : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {formatLevel(lv)}
                  </button>
                ))}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setPlacementOpen(true)}
                  className="h-7 px-2 text-xs text-primary"
                >
                  Placement
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              {units.length === 0 ? (
                <div className="h-36 animate-pulse rounded-xl bg-muted" />
              ) : (
                units.map((u) => {
                  const total = u.coreCardIds.length;
                  const pct = total > 0 ? Math.round((u.startedCount / total) * 100) : 0;
                  const isUpNext = nextUnit?.id === u.id;

                  return (
                    <div
                      key={u.id}
                      className={cn(
                        "flex flex-col gap-3 rounded-xl border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between",
                        isUpNext
                          ? "border-primary/45 bg-primary-tint/30"
                          : "border-border bg-card-muted/40",
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                            u.completed
                              ? "bg-matsuba/15 text-matsuba"
                              : isUpNext
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {u.completed ? <Check className="size-4" /> : u.index}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              {u.title}
                            </p>
                            {isUpNext && !u.completed && (
                              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                                Up Next
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {u.subtitle} · {u.vocab.length} words
                            {u.verbs.length ? `, ${u.verbs.length} verbs` : ""}
                            {u.grammar.length ? `, ${u.grammar.length} grammar` : ""}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <Progress value={pct} className="h-1.5 flex-1" />
                            <span data-numeric className="text-[11px] text-muted-foreground">
                              {u.startedCount}/{total}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        asChild
                        size="sm"
                        variant={isUpNext ? "default" : "outline"}
                        className="shrink-0"
                      >
                        <Link href={`/lesson?level=${pathLevel}&unit=${u.index}`}>
                          {u.completed ? "Review" : u.startedCount > 0 ? "Continue" : "Start"}
                        </Link>
                      </Button>
                    </div>
                  );
                })
              )}
              {!user && (
                <p className="pt-1 text-center text-xs text-muted-foreground">
                  Studying as a guest on this device.{" "}
                  <button
                    type="button"
                    onClick={openLogin}
                    className="font-medium text-primary hover:underline"
                  >
                    Log in or sign up
                  </button>{" "}
                  anytime to sync across devices.
                </p>
              )}
            </CardContent>
          </Card>

          <section>
            <h2 className="mb-3 text-base font-semibold text-foreground">
              Practice &amp; Immersion
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {practiceShortcuts.map((item) => (
                <Link key={item.href} href={item.href} className="group">
                  <Card className="h-full gap-0 py-4 transition-[transform,box-shadow,border-color] duration-(--dur-2) ease-(--ease-out-expo) group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-e2">
                    <CardContent className="flex flex-col gap-2.5 px-4">
                      <div
                        className={`inline-flex size-9 items-center justify-center rounded-lg ${item.tile}`}
                      >
                        <item.icon className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                          {item.label}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {spotlightWord && (
            <Card className="border-border/90">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="size-4 text-primary" />
                  Quick Word Check · {formatLevel(spotlightWord.level)}
                </CardTitle>
                <div className="flex items-center gap-1.5">
                  <SpeakButton text={spotlightWord.word} size="sm" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleNextWord}
                    className="h-8 px-2 text-xs"
                  >
                    <Shuffle className="size-3.5" />
                    Next
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-card-muted/50 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <p
                        lang={language}
                        className={
                          language === "ja"
                            ? "font-jp text-2xl font-semibold text-foreground"
                            : "text-2xl font-semibold text-foreground"
                        }
                      >
                        {spotlightWord.word}
                      </p>
                      <Badge variant="outline" className="text-[10px]">
                        {spotlightWord.partOfSpeech}
                      </Badge>
                    </div>
                    {spotlightWord.reading && spotlightWord.reading !== spotlightWord.word && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {spotlightWord.reading}
                      </p>
                    )}
                    {revealed ? (
                      <p className="mt-2 text-sm font-medium text-primary">
                        {spotlightWord.meaning}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRevealed((r) => !r)}
                    className="shrink-0"
                  >
                    {revealed ? (
                      <>
                        <EyeOff className="size-3.5" /> Hide meaning
                      </>
                    ) : (
                      <>
                        <Eye className="size-3.5" /> Reveal meaning
                      </>
                    )}
                  </Button>
                </div>

                {revealed && <PolyglotBridgePill related={spotlightRelated} compact />}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {gradedFeedback ?? "Rate this word to add it to your SRS schedule"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickGrade(2)}
                    >
                      <BookmarkPlus className="size-3.5" />
                      Study later
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleQuickGrade(4)}
                    >
                      <Check className="size-3.5" />I know this
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Active Level Mastery + Stats + Activity */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="size-4 text-primary" />
                {formatLevel(pathLevel)} Mastery
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {levelCategories.map((cat) => {
                const pct =
                  cat.total > 0
                    ? Math.round((cat.progress / cat.total) * 100)
                    : 0;
                return (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    className="group flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <cat.icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                        <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                          {cat.label}
                        </span>
                      </div>
                      <span
                        data-numeric
                        className="text-xs font-medium text-muted-foreground"
                      >
                        {cat.progress}/{cat.total} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="size-4 text-primary" />
                {meta.label} Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-2">
                <Link
                  href="/vocabulary"
                  className="group rounded-lg border border-border bg-card-muted/50 p-2.5 text-center transition-colors hover:border-primary/40"
                >
                  <p
                    data-numeric
                    className="text-lg font-semibold text-foreground group-hover:text-primary"
                  >
                    {mounted ? langCardStats.vocab : 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Words</p>
                </Link>
                <Link
                  href="/verbs"
                  className="group rounded-lg border border-border bg-card-muted/50 p-2.5 text-center transition-colors hover:border-matsuba/50"
                >
                  <p
                    data-numeric
                    className="text-lg font-semibold text-foreground group-hover:text-matsuba"
                  >
                    {mounted ? langCardStats.verbs : 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Verbs</p>
                </Link>
                <Link
                  href="/lesson"
                  className="group rounded-lg border border-border bg-card-muted/50 p-2.5 text-center transition-colors hover:border-shu/50"
                >
                  <p
                    data-numeric
                    className="text-lg font-semibold text-foreground group-hover:text-shu"
                  >
                    {mounted ? completedUnitsCount : 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Units</p>
                </Link>
              </div>

              <div className="flex items-center gap-4 border-t border-border pt-4">
                <div className="relative flex size-14 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 80 80" className="size-full -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="7"
                      className="text-secondary"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="7"
                      strokeDasharray={`${(avgScore / 100) * 213.6} 213.6`}
                      strokeLinecap="round"
                      className="text-primary transition-all duration-700"
                    />
                  </svg>
                  <span
                    data-numeric
                    className="absolute text-sm font-bold text-primary"
                  >
                    {avgScore}%
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    Quiz Average
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {quizScores.length} quiz{quizScores.length === 1 ? "" : "zes"} completed
                  </p>
                  <Link
                    href="/quiz"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Take a quiz
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="size-4 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {recentActivities.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No activity yet. Start Lesson 1!
                </p>
              ) : (
                recentActivities.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-secondary/50"
                  >
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <HelpCircle className="size-3.5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {item.action}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="px-1.5 py-0 text-[10px]"
                        >
                          {item.category}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {formatActivityTime(item.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <PlacementDialog
        open={placementOpen}
        onOpenChange={setPlacementOpen}
        onComplete={(lv) => {
          setPlacedLevel(lv);
          setPathLevel(lv);
        }}
      />
    </div>
  );
}
