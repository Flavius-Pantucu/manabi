"use client";

import { useState, useMemo, useDeferredValue, useEffect } from "react";
import { Search, Zap, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SpeakButton } from "@/components/speak-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LevelFilter } from "@/components/level-filter";
import { ReviewSession } from "@/components/review-session";
import { useLevelContent } from "@/hooks/use-level-content";
import { useContent } from "@/lib/content/provider";
import { loadVerbs } from "@/lib/content/loader";
import type { Level, Verb } from "@/lib/content/types";
import { useLanguage } from "@/lib/language-context";

const GROUP_TONE: Record<string, string> = {
  "Group 1": "bg-ai/12 text-ai",
  "Group 2": "bg-matsuba/12 text-matsuba",
  "Group 3": "bg-shu/12 text-shu",
  "-ar": "bg-ai/12 text-ai",
  "-er": "bg-matsuba/12 text-matsuba",
  "-ir": "bg-fuji/12 text-fuji",
  "-re": "bg-kincha/12 text-kincha",
  "-are": "bg-ai/12 text-ai",
  "-ere": "bg-matsuba/12 text-matsuba",
  "-ire": "bg-fuji/12 text-fuji",
  "Irregular": "bg-shu/12 text-shu",
  "Irrégulier": "bg-shu/12 text-shu",
  "Irregolare": "bg-shu/12 text-shu",
};

const FORMS_JA: { key: string; label: string; jp: string }[] = [
  { key: "masu", label: "Polite", jp: "ます形" },
  { key: "te", label: "Te-form", jp: "て形" },
  { key: "ta", label: "Past plain", jp: "た形" },
  { key: "nai", label: "Negative", jp: "ない形" },
  { key: "nakatta", label: "Past negative", jp: "なかった" },
  { key: "potential", label: "Potential", jp: "可能" },
  { key: "volitional", label: "Volitional", jp: "意向" },
  { key: "passive", label: "Passive", jp: "受身" },
  { key: "causative", label: "Causative", jp: "使役" },
  { key: "conditional_ba", label: "Conditional ば", jp: "仮定" },
  { key: "conditional_tara", label: "Conditional たら", jp: "たら" },
  { key: "imperative", label: "Imperative", jp: "命令" },
];

const FORMS_ES: { key: string; label: string; jp: string }[] = [
  { key: "presente_yo", label: "Present (yo)", jp: "Presente" },
  { key: "presente_tu", label: "Present (tú)", jp: "Presente" },
  { key: "presente_el", label: "Present (él/ella)", jp: "Presente" },
  { key: "presente_nosotros", label: "Present (nosotros)", jp: "Presente" },
  { key: "presente_ellos", label: "Present (ellos)", jp: "Presente" },
  { key: "preterito_yo", label: "Preterite (yo)", jp: "Pretérito" },
  { key: "imperfecto_yo", label: "Imperfect (yo)", jp: "Imperfecto" },
  { key: "futuro_yo", label: "Future (yo)", jp: "Futuro" },
  { key: "condicional_yo", label: "Conditional (yo)", jp: "Condicional" },
  { key: "subjuntivo_yo", label: "Subjunctive (yo)", jp: "Subjuntivo" },
  { key: "imperativo_tu", label: "Imperative (tú)", jp: "Imperativo" },
  { key: "participio", label: "Past Participle", jp: "Participio" },
];

const FORMS_FR: { key: string; label: string; jp: string }[] = [
  { key: "presente_je", label: "Present (je)", jp: "Présent" },
  { key: "presente_tu", label: "Present (tu)", jp: "Présent" },
  { key: "presente_il", label: "Present (il/elle)", jp: "Présent" },
  { key: "presente_nous", label: "Present (nous)", jp: "Présent" },
  { key: "presente_ils", label: "Present (ils/elles)", jp: "Présent" },
  { key: "passe_compose_je", label: "Passé composé (je)", jp: "Passé composé" },
  { key: "imparfait_je", label: "Imperfect (je)", jp: "Imparfait" },
  { key: "futur_je", label: "Future (je)", jp: "Futur" },
  { key: "conditionnel_je", label: "Conditional (je)", jp: "Conditionnel" },
  { key: "subjonctif_je", label: "Subjunctive (je)", jp: "Subjonctif" },
  { key: "imperatif_tu", label: "Imperative (tu)", jp: "Impératif" },
  { key: "participe", label: "Past Participle", jp: "Participe" },
];

const FORMS_IT: { key: string; label: string; jp: string }[] = [
  { key: "presente_io", label: "Present (io)", jp: "Presente" },
  { key: "presente_tu", label: "Present (tu)", jp: "Presente" },
  { key: "presente_lui", label: "Present (lui/lei)", jp: "Presente" },
  { key: "presente_noi", label: "Present (noi)", jp: "Presente" },
  { key: "presente_loro", label: "Present (loro)", jp: "Presente" },
  { key: "passato_prossimo_io", label: "Passato prossimo (io)", jp: "Passato prossimo" },
  { key: "imperfetto_io", label: "Imperfect (io)", jp: "Imperfetto" },
  { key: "futuro_io", label: "Future (io)", jp: "Futuro" },
  { key: "condizionale_io", label: "Conditional (io)", jp: "Condizionale" },
  { key: "congiuntivo_io", label: "Subjunctive (io)", jp: "Congiuntivo" },
  { key: "imperativo_tu", label: "Imperative (tu)", jp: "Imperativo" },
  { key: "participio", label: "Past Participle", jp: "Participio" },
];

function Conjugations({ v }: { v: Verb }) {
  const { language } = useLanguage();
  const forms =
    language === "es"
      ? FORMS_ES
      : language === "fr"
        ? FORMS_FR
        : language === "it"
          ? FORMS_IT
          : FORMS_JA;
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p lang={language} className={cn("text-3xl font-semibold text-foreground", language === "ja" && "font-jp")}>
              {v.dictionary}
            </p>
            <p lang={language} className={cn("text-sm text-muted-foreground", language === "ja" && "font-jp")}>{v.reading}</p>
            <p className="mt-1 text-sm text-foreground">{v.meaning}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className={cn("rounded-md px-2 py-1 text-xs font-medium", GROUP_TONE[v.group] ?? "bg-secondary text-secondary-foreground")}>
              {v.group}
            </span>
            <SpeakButton text={v.dictionary} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              {forms.map((f) => {
                const val = v.conjugations[f.key];
                if (!val) return null;
                return (
                  <tr key={f.key} className="border-b border-border last:border-0">
                    <th scope="row" className="py-2 pr-3 text-left font-medium text-muted-foreground">
                      {f.label}{" "}
                      <span lang={language} className={cn("text-xs opacity-70", language === "ja" && "font-jp")}>{f.jp}</span>
                    </th>
                    <td lang={language} className={cn("py-2 text-base font-medium text-foreground", language === "ja" && "font-jp")}>
                      {val}
                    </td>
                    <td className="w-9 py-2">
                      <SpeakButton text={val} size="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

const PAGE = 60;

export function VerbsContent() {
  const { language } = useLanguage();
  const [level, setLevel] = useState<Level>("N5");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Verb | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [drilling, setDrilling] = useState(false);
  const { manifest } = useContent();
  const { data, loading, error } = useLevelContent(level, loadVerbs);
  const deferred = useDeferredValue(q);

  useEffect(() => { setSelected(null); setShown(PAGE); }, [level, deferred]);
  useEffect(() => { if (!selected && data.length) setSelected(data[0]); }, [data, selected]);

  const filtered = useMemo(() => {
    const s = deferred.trim().toLowerCase();
    if (!s) return data;
    return data.filter(
      (v) => v.dictionary.includes(s) || v.reading.includes(s) || v.meaning.toLowerCase().includes(s),
    );
  }, [data, deferred]);

  const counts = useMemo(() => {
    if (!manifest) return undefined;
    return Object.fromEntries(
      Object.entries(manifest.levels).map(([k, v]) => [k, v.verbs]),
    ) as Partial<Record<Level, number>>;
  }, [manifest]);

  if (drilling) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold tracking-tight">Conjugation drill</h1>
          <Button variant="ghost" size="sm" onClick={() => setDrilling(false)}>
            Back to list
          </Button>
        </div>
        <ReviewSession deck="verbs" level={level} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Verbs{" "}
          <span
            lang={language}
            className={cn(
              "text-base font-normal text-muted-foreground",
              language === "ja" && "font-jp",
            )}
          >
            {language === "es"
              ? "Verbos"
              : language === "fr"
                ? "Verbes"
                : language === "it"
                  ? "Verbi"
                  : "動詞"}
          </span>
        </h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          {language === "ja"
            ? "1,218 verbs in twelve forms each. Conjugations are generated from the godan and ichidan rules, so they are consistent — the drill asks you to produce them, not just recognise them."
            : "Essential verbs conjugated across tenses and moods. Study the patterns or drill them actively."}
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <LevelFilter value={level} onChange={setLevel} counts={counts} />
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search verb or meaning…"
              className="pl-9 pr-9"
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
                <span className="sr-only">Clear search</span>
              </button>
            )}
          </div>
          <Button onClick={() => setDrilling(true)}>
            <Zap className="size-4" /> Drill
          </Button>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/35 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[18rem_1fr]">
          <div className="flex flex-col gap-1.5">
            {filtered.slice(0, shown).map((v) => (
              <button
                key={v.id}
                onClick={() => setSelected(v)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors duration-(--dur-1)",
                  selected?.id === v.id
                    ? "border-primary bg-primary-tint"
                    : "border-border bg-card hover:border-primary hover:bg-accent",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span lang={language} className={cn("block text-base font-medium text-foreground", language === "ja" && "font-jp")}>
                    {v.dictionary}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{v.meaning}</span>
                </span>
                <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold", GROUP_TONE[v.group])}>
                  {v.group.replace("Group ", "G")}
                </span>
              </button>
            ))}
            {shown < filtered.length && (
              <Button variant="outline" onClick={() => setShown((s) => s + PAGE * 2)} className="mt-2">
                Show more ({filtered.length - shown} left)
              </Button>
            )}
            {filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No verbs match.</p>
            )}
          </div>

          <div className="lg:sticky lg:top-6 lg:self-start">
            {selected ? (
              <Conjugations v={selected} />
            ) : (
              <Card>
                <CardContent className="py-14 text-center text-sm text-muted-foreground">
                  Select a verb to see every form.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
