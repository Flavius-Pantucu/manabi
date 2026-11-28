"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SpeakButton } from "@/components/speak-button";
import { PolyglotBridgePill } from "@/components/polyglot-bridge-pill";
import { useSrs } from "@/hooks/use-srs";
import { useContent, useRequestLevels } from "@/lib/content/provider";
import { useLanguage } from "@/lib/language-context";
import { useLearning } from "@/lib/learning-context";
import { useCrossLinks } from "@/hooks/use-cross-links";
import { LEVELS, type Level } from "@/lib/content/types";
import { buildLessonBatch, buildUnitsForLevel, type LessonCandidate, type StudyUnit } from "@/lib/srs/units";
import { GRADE } from "@/lib/srs/scheduler";
import { answerMatches, isNearMiss, toKana } from "@/lib/srs/romaji";
import { speak } from "@/lib/speech";
import { triggerSakura } from "@/lib/confetti";
import { LANGUAGE_META } from "@/lib/language-utils";

type Phase = "pick" | "learn" | "practice" | "done";

interface PracticeStep {
  candidate: LessonCandidate;
  mode: "choice" | "audio" | "recall";
  firstTry: boolean;
}

export function LessonSession() {
  const searchParams = useSearchParams();
  const { language, formatLevel } = useLanguage();
  const { state, langSettings, grade, contentLoading } = useSrs();
  const { levels } = useContent();
  const { autoPlayAudio, completedUnits, completeUnit, recordStudyEvent } = useLearning();
  const { relatedFor } = useCrossLinks();

  // Ensure the active level (or URL query level) is loaded.
  const qLevel = searchParams.get("level") as Level | null;
  const qUnit = Number(searchParams.get("unit") || 0);
  const initialLevel: Level =
    qLevel && LEVELS.includes(qLevel)
      ? qLevel
      : (langSettings.levels[0] as Level) ?? "N5";

  const [selectedLevel, setSelectedLevel] = useState<Level>(initialLevel);
  useRequestLevels([selectedLevel]);

  const levelContent = useMemo(
    () => levels.find((l) => l.level === selectedLevel),
    [levels, selectedLevel],
  );

  const units = useMemo(
    () => buildUnitsForLevel(levelContent, language, state.cards, completedUnits),
    [levelContent, language, state.cards, completedUnits],
  );

  const defaultUnit = useMemo(() => {
    if (qUnit > 0) {
      const exact = units.find((u) => u.index === qUnit);
      if (exact) return exact;
    }
    return units.find((u) => !u.completed) ?? units[0] ?? null;
  }, [units, qUnit]);

  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const activeUnit: StudyUnit | null = useMemo(
    () => units.find((u) => u.id === activeUnitId) ?? defaultUnit,
    [units, activeUnitId, defaultUnit],
  );

  const [phase, setPhase] = useState<Phase>("pick");
  const [batch, setBatch] = useState<LessonCandidate[]>([]);
  const [learnIdx, setLearnIdx] = useState(0);

  // Practice state
  const [practiceQueue, setPracticeQueue] = useState<PracticeStep[]>([]);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [outcome, setOutcome] = useState<"correct" | "near" | "wrong" | null>(null);
  const [firstTryFailed, setFirstTryFailed] = useState<Set<string>>(new Set());
  const [fastTracked, setFastTracked] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-start if user arrived with explicit ?unit=...
  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (
      qUnit > 0 &&
      !autoStartedRef.current &&
      activeUnit &&
      levelContent &&
      phase === "pick"
    ) {
      autoStartedRef.current = true;
      startLesson(activeUnit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qUnit, activeUnit, levelContent]);

  function startLesson(unit: StudyUnit) {
    if (!levelContent) return;
    const candidates = buildLessonBatch(unit, levelContent, state.cards, language, 6);
    if (candidates.length === 0) return;
    setActiveUnitId(unit.id);
    setBatch(candidates);
    setLearnIdx(0);
    setFastTracked(new Set());
    setFirstTryFailed(new Set());
    setPhase("learn");
  }

  function startPractice(itemsToPractice: LessonCandidate[]) {
    if (itemsToPractice.length === 0) {
      finishLesson([]);
      return;
    }
    const steps: PracticeStep[] = itemsToPractice.map((candidate, idx) => {
      let mode: PracticeStep["mode"] = "choice";
      if (idx % 3 === 1 && candidate.speak) mode = "audio";
      else if (idx % 3 === 2 && candidate.kind !== "grammar") mode = "recall";
      return { candidate, mode, firstTry: true };
    });
    setPracticeQueue(steps);
    setPracticeIdx(0);
    setPicked(null);
    setTyped("");
    setChecked(false);
    setOutcome(null);
    setPhase("practice");
  }

  function finishLesson(practiced: LessonCandidate[]) {
    for (const c of practiced) {
      const hadError = firstTryFailed.has(c.cardId);
      grade(c.cardId, hadError ? GRADE.HARD : GRADE.GOOD);
    }
    if (activeUnit) {
      const willComplete =
        activeUnit.startedCount + practiced.length >= activeUnit.coreCardIds.length;
      if (willComplete) {
        completeUnit(activeUnit.id, `${formatLevel(activeUnit.level)} · ${activeUnit.title}`);
      } else {
        recordStudyEvent({
          action: `Completed ${formatLevel(activeUnit.level)} lesson: ${activeUnit.title}`,
          category: "General",
          countDaily: true,
        });
        triggerSakura();
      }
    }
    setPhase("done");
  }

  const currentLearn = batch[learnIdx];
  const currentStep = practiceQueue[practiceIdx];

  useEffect(() => {
    if (phase === "learn" && currentLearn?.speak && autoPlayAudio) {
      speak(currentLearn.speak, { lang: language });
    }
  }, [phase, learnIdx, currentLearn, autoPlayAudio, language]);

  useEffect(() => {
    if (phase !== "practice" || !currentStep) return;
    setPicked(null);
    setTyped("");
    setChecked(false);
    setOutcome(null);
    if (currentStep.mode === "audio" && currentStep.candidate.speak) {
      const t = window.setTimeout(() => {
        speak(currentStep.candidate.speak!, { lang: language, rate: 0.9 });
      }, 120);
      return () => window.clearTimeout(t);
    }
    if (currentStep.mode === "recall") {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [phase, practiceIdx, currentStep, language]);

  const checkPractice = () => {
    if (!currentStep || checked) return;
    const { candidate, mode } = currentStep;
    const value = mode === "recall" ? typed : (picked ?? "");
    if (!value.trim()) return;

    const allowRomaji = language === "ja";
    const ok =
      mode === "recall"
        ? answerMatches(value, candidate.accepts, allowRomaji)
        : value === candidate.meaning;
    const near =
      !ok && mode === "recall" && isNearMiss(value, candidate.accepts, allowRomaji);

    if (!ok) {
      setFirstTryFailed((prev) => new Set(prev).add(candidate.cardId));
      setPracticeQueue((q) => [...q, { ...currentStep, firstTry: false }]);
    }
    setOutcome(ok ? "correct" : near ? "near" : "wrong");
    setChecked(true);
  };

  const nextPractice = () => {
    if (practiceIdx + 1 >= practiceQueue.length) {
      const practiced = batch.filter((b) => !fastTracked.has(b.cardId));
      finishLesson(practiced);
    } else {
      setPracticeIdx((i) => i + 1);
    }
  };

  if (contentLoading && !levelContent) {
    return <div className="h-72 animate-pulse rounded-xl bg-muted" />;
  }

  // ── Phase 0: Unit Picker / Overview ────────────────────────────────────────
  if (phase === "pick") {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Guided Lessons{" "}
              <span
                lang={language}
                className={cn(
                  "text-base font-normal text-muted-foreground",
                  language === "ja" && "font-jp",
                )}
              >
                {LANGUAGE_META[language].nativeLabel}
              </span>
            </h1>
            <Button asChild variant="ghost" size="sm">
              <Link href="/">
                <ArrowLeft className="size-4" /> Dashboard
              </Link>
            </Button>
          </div>
          <p className="max-w-prose text-sm text-muted-foreground">
            Learn 6 items at a time with pronunciation and context, practice them
            immediately, and automatically schedule them into spaced repetition.
          </p>
        </header>

        {/* Level selector */}
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lv) => {
            const on = selectedLevel === lv;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setSelectedLevel(lv);
                  setActiveUnitId(null);
                }}
                className={cn(
                  "min-h-9 rounded-lg border px-3 text-sm font-medium transition-colors",
                  on
                    ? "border-primary bg-primary-tint text-secondary-foreground"
                    : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {formatLevel(lv)}
              </button>
            );
          })}
        </div>

        {/* Units Grid */}
        <div className="grid gap-3 md:grid-cols-2">
          {units.map((u) => {
            const isNext = activeUnit?.id === u.id;
            const total = u.coreCardIds.length;
            const pct = total > 0 ? Math.round((u.startedCount / total) * 100) : 0;

            return (
              <Card
                key={u.id}
                className={cn(
                  "transition-colors",
                  isNext && "border-primary/50 bg-primary-tint/30",
                )}
              >
                <CardContent className="flex flex-col gap-3 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          Unit {u.index}
                        </span>
                        {u.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-matsuba/15 px-2 py-0.5 text-[10px] font-semibold text-matsuba">
                            <Check className="size-3" /> Complete
                          </span>
                        )}
                        {isNext && !u.completed && (
                          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Up Next
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold text-foreground">
                        {u.title}
                      </h2>
                      <p className="text-xs text-muted-foreground">{u.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                    <span>{u.vocab.length} words</span>
                    {u.verbs.length > 0 && <span>· {u.verbs.length} verbs</span>}
                    {u.grammar.length > 0 && <span>· {u.grammar.length} grammar</span>}
                    {u.reading && <span>· 1 reading</span>}
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>{u.startedCount} / {total} started</span>
                      <span data-numeric>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      size="sm"
                      variant={isNext ? "default" : "outline"}
                      onClick={() => startLesson(u)}
                    >
                      <Sparkles className="size-3.5" />
                      {u.startedCount === 0
                        ? "Start Lesson"
                        : u.completed
                          ? "Practice Again"
                          : "Continue Lesson"}
                    </Button>
                    {u.reading && (
                      <Button asChild size="sm" variant="ghost">
                        <Link href="/reading">
                          <BookOpen className="size-3.5" /> Reading
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Phase 1: Learn (Introduce items before testing) ────────────────────────
  if (phase === "learn" && currentLearn) {
    const related = relatedFor(currentLearn.primary, currentLearn.meaning);
    const knownElsewhere = related.find((r) => r.knownInSrs);

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => setPhase("pick")}>
            <ArrowLeft className="size-4" /> Units
          </Button>
          <span className="text-xs font-medium text-muted-foreground">
            Learn · {learnIdx + 1} of {batch.length}
          </span>
        </div>

        <Progress value={((learnIdx + 1) / batch.length) * 100} className="h-2" />

        <Card>
          <CardContent className="flex flex-col gap-5 px-6 py-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-primary-tint px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-secondary-foreground">
                {currentLearn.kind}
              </span>
              {currentLearn.speak && (
                <SpeakButton text={currentLearn.speak} />
              )}
            </div>

            <div className="text-center">
              <p
                lang={language}
                className={cn(
                  "font-semibold text-foreground",
                  language === "ja" ? "font-jp text-5xl" : "text-4xl",
                )}
              >
                {currentLearn.primary}
              </p>
              {currentLearn.reading && currentLearn.reading !== currentLearn.primary && (
                <p
                  lang={language}
                  className={cn(
                    "mt-2 text-lg text-muted-foreground",
                    language === "ja" && "font-jp",
                  )}
                >
                  {currentLearn.reading}
                </p>
              )}
              <p className="mt-4 text-xl font-semibold text-primary">
                {currentLearn.meaning}
              </p>
              {currentLearn.detail && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {currentLearn.detail}
                </p>
              )}
            </div>

            {currentLearn.example && (
              <div className="rounded-xl border border-border bg-card-muted/60 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Example
                </p>
                <p
                  lang={language}
                  className={cn(
                    "mt-1 text-base font-medium text-foreground",
                    language === "ja" && "font-jp",
                  )}
                >
                  {currentLearn.example.text}
                </p>
                {currentLearn.example.reading && (
                  <p className="text-xs italic text-muted-foreground">
                    {currentLearn.example.reading}
                  </p>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {currentLearn.example.meaning}
                </p>
              </div>
            )}

            <PolyglotBridgePill related={related} />

            {knownElsewhere && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-matsuba/30 bg-matsuba/8 px-3 py-2 text-xs">
                <span className="text-foreground">
                  You already know <strong>{knownElsewhere.term.w}</strong> in{" "}
                  {LANGUAGE_META[knownElsewhere.lang].label}. Fast-track this card?
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    grade(currentLearn.cardId, GRADE.EASY);
                    setFastTracked((prev) => new Set(prev).add(currentLearn.cardId));
                    if (learnIdx + 1 < batch.length) {
                      setLearnIdx((i) => i + 1);
                    } else {
                      const remaining = batch.filter(
                        (b) => b.cardId !== currentLearn.cardId && !fastTracked.has(b.cardId),
                      );
                      startPractice(remaining);
                    }
                  }}
                >
                  Mark Known
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={learnIdx === 0}
                onClick={() => setLearnIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="size-4" /> Back
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (learnIdx + 1 < batch.length) {
                    setLearnIdx((i) => i + 1);
                  } else {
                    const remaining = batch.filter((b) => !fastTracked.has(b.cardId));
                    startPractice(remaining);
                  }
                }}
              >
                {learnIdx + 1 < batch.length ? "Next item" : "Start practice"}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Phase 2: Practice (Multi-modal quick verification) ─────────────────────
  if (phase === "practice" && currentStep) {
    const { candidate, mode } = currentStep;
    const related = checked ? relatedFor(candidate.primary, candidate.meaning) : [];

    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => setPhase("pick")}>
            <ArrowLeft className="size-4" /> Exit lesson
          </Button>
          <span className="text-xs font-medium text-muted-foreground">
            Practice · {practiceIdx + 1} / {practiceQueue.length}
          </span>
        </div>

        <Progress value={(practiceIdx / practiceQueue.length) * 100} className="h-2" />

        <Card>
          <CardContent className="flex flex-col gap-5 px-6 py-8">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {mode === "audio"
                  ? "Listen and choose the meaning"
                  : mode === "recall"
                    ? `Type the ${LANGUAGE_META[language].label} word`
                    : "Choose the matching meaning"}
              </span>
              {candidate.speak && mode !== "audio" && (
                <SpeakButton text={candidate.speak} size="sm" />
              )}
            </div>

            {mode === "audio" ? (
              <div className="flex flex-col items-center gap-3 py-3">
                <Button
                  type="button"
                  size="lg"
                  className="h-14 rounded-full px-7"
                  onClick={() => speak(candidate.speak!, { lang: language, rate: 0.9 })}
                >
                  <Headphones className="size-5" /> Play Audio
                </Button>
                <button
                  type="button"
                  onClick={() => speak(candidate.speak!, { lang: language, rate: 0.65 })}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Volume2 className="size-3.5" /> Play slowly (0.65×)
                </button>
              </div>
            ) : mode === "recall" ? (
              <p className="text-center text-2xl font-semibold text-foreground">
                {candidate.meaning}
              </p>
            ) : (
              <p
                lang={language}
                className={cn(
                  "text-center font-semibold text-foreground",
                  language === "ja" ? "font-jp text-5xl" : "text-3xl",
                )}
              >
                {candidate.primary}
              </p>
            )}

            {mode === "recall" ? (
              <div className="flex flex-col gap-2">
                <Input
                  ref={inputRef}
                  value={typed}
                  disabled={checked}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !checked) {
                      e.preventDefault();
                      checkPractice();
                    }
                  }}
                  placeholder={
                    language === "ja"
                      ? "Type in romaji or kana…"
                      : `Type in ${LANGUAGE_META[language].label}…`
                  }
                  className="h-12 text-center text-lg"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                {language === "ja" && (
                  <p lang="ja" className="min-h-6 text-center font-jp text-lg text-muted-foreground">
                    {typed && !checked ? toKana(typed) : ""}
                  </p>
                )}
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {candidate.choices.map((opt) => {
                  const isAnswer = opt === candidate.meaning;
                  const isSel = picked === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checked}
                      onClick={() => setPicked(opt)}
                      className={cn(
                        "min-h-12 rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors",
                        !checked && isSel && "border-primary bg-primary-tint text-secondary-foreground",
                        !checked && !isSel && "border-input hover:bg-accent hover:text-accent-foreground",
                        checked && isAnswer && "border-matsuba bg-matsuba/12 text-matsuba",
                        checked && isSel && !isAnswer && "border-destructive bg-destructive/10 text-destructive",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {checked && (
              <div
                className={cn(
                  "rounded-lg border px-4 py-3 text-center",
                  outcome === "correct"
                    ? "border-matsuba/40 bg-matsuba/10"
                    : outcome === "near"
                      ? "border-kincha/40 bg-kincha/10"
                      : "border-destructive/35 bg-destructive/10",
                )}
              >
                <p className="flex items-center justify-center gap-2 text-sm font-semibold">
                  {outcome === "correct" ? (
                    <><Check className="size-4 text-matsuba" /><span className="text-matsuba">Correct</span></>
                  ) : outcome === "near" ? (
                    <><ArrowRight className="size-4 text-kincha" /><span className="text-kincha">Almost — check spelling/accents</span></>
                  ) : (
                    <><X className="size-4 text-destructive" /><span className="text-destructive">We&rsquo;ll review this again in a moment</span></>
                  )}
                </p>
                <p
                  lang={language}
                  className={cn("mt-1 text-lg font-semibold text-foreground", language === "ja" && "font-jp")}
                >
                  {candidate.primary} — {candidate.meaning}
                </p>
                {related.length > 0 && <PolyglotBridgePill related={related} compact className="mt-3" />}
              </div>
            )}

            {!checked ? (
              <Button
                type="button"
                size="lg"
                onClick={checkPractice}
                disabled={mode === "recall" ? !typed.trim() : !picked}
              >
                Check
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={nextPractice}>
                {practiceIdx + 1 >= practiceQueue.length ? "Finish Lesson" : "Continue"}
                <ArrowRight className="size-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Phase 3: Lesson Complete ───────────────────────────────────────────────
  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="flex flex-col items-center gap-5 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-matsuba/15 text-matsuba">
          <Sparkles className="size-7" />
        </span>
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Lesson complete!</h2>
          <p
            lang={language}
            className={cn("mt-1 text-sm text-muted-foreground", language === "ja" && "font-jp")}
          >
            {LANGUAGE_META[language].completionGreeting} · {batch.length} items added to your SRS deck
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {activeUnit && (
            <Button onClick={() => startLesson(activeUnit)}>
              <RotateCcw className="size-4" /> Next batch in Unit {activeUnit.index}
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/review">
              <Compass className="size-4" /> Go to Review
            </Link>
          </Button>
          {activeUnit?.reading && (
            <Button asChild variant="outline">
              <Link href="/reading">
                <BookOpen className="size-4" /> Unit Reading
              </Link>
            </Button>
          )}
          <Button asChild variant="ghost">
            <Link href="/">Back to Dashboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
