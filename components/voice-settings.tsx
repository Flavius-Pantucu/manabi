"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Volume2, TriangleAlert, Check, Wifi, HardDrive, RefreshCw, ChevronDown, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/lib/language-context";
import { LANGUAGE_META } from "@/lib/language-utils";
import {
  listVoicesForLanguage, allVoices, getPreferredVoiceURI, setPreferredVoiceURI,
  getRate, setRate, onVoicesReady, speak, refreshVoices, getTtsProvider,
  getElevenLabsModelName, type VoiceOption, type TtsProvider,
} from "@/lib/speech";

export function VoiceSettings() {
  const { language } = useLanguage();
  const meta = LANGUAGE_META[language];
  const sample = meta.sampleAudio;

  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [every, setEvery] = useState<VoiceOption[]>([]);
  const [provider, setProvider] = useState<TtsProvider>("pending");
  const [pref, setPref] = useState<string | null>(null);
  const [rate, setRateState] = useState(0.9);
  const [networkOnly, setNetworkOnly] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const sync = useCallback(() => {
    const p = getTtsProvider();
    const langVoices = listVoicesForLanguage(language);
    setProvider(p);
    setVoices(langVoices);
    setEvery(allVoices());
    setPref(getPreferredVoiceURI(language));
    setNetworkOnly(
      p === "browser" && langVoices.length > 0 && langVoices.every((v) => !v.localService),
    );
  }, [language]);

  useEffect(() => {
    sync();
    setRateState(getRate());
    return onVoicesReady(sync);
  }, [sync]);

  const test = (uri?: string) => {
    setFailed(false);
    if (uri !== undefined) {
      setPreferredVoiceURI(uri, language);
      setPref(uri);
    }
    speak(sample, { lang: language, rate, onUnavailable: () => setFailed(true) });
  };

  const isElevenLabs = provider === "elevenlabs";
  const supported =
    isElevenLabs || (typeof window !== "undefined" && "speechSynthesis" in window);
  const noneAtAll = every.length === 0;
  const langPrefix = new RegExp(`^${language}(-|_|$)`, "i");
  const activeElevenLabsURI =
    voices.find((v) => v.voiceURI === pref)?.voiceURI ?? voices[0]?.voiceURI ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Volume2 className="size-4 text-muted-foreground" />
          Pronunciation voice ({meta.label})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-muted px-3 py-2.5">
          {isElevenLabs ? (
            <>
              <span className="flex items-center gap-1.5 text-sm">
                <Sparkles className="size-3.5 text-primary" />
                <span className="text-muted-foreground">Engine: </span>
                <span className="font-semibold text-foreground">ElevenLabs</span>
              </span>
              <span className="text-xs font-mono text-muted-foreground">
                {getElevenLabsModelName()}
              </span>
            </>
          ) : (
            <>
              <span className="text-sm">
                <span className="text-muted-foreground">Voices detected: </span>
                <span data-numeric className="font-semibold text-foreground">{every.length}</span>
              </span>
              <span className="text-sm">
                <span className="text-muted-foreground">{meta.label}: </span>
                <span
                  data-numeric
                  className={cn(
                    "font-semibold",
                    voices.length ? "text-matsuba" : "text-shu",
                  )}
                >
                  {voices.length}
                </span>
              </span>
              <button
                onClick={() => {
                  refreshVoices();
                  sync();
                }}
                className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                <RefreshCw className="size-3" /> Rescan
              </button>
            </>
          )}
        </div>

        {isElevenLabs ? (
          <p className="text-sm text-muted-foreground">
            Best-suited neural voices for {meta.label} are selected automatically. Switch between Female and Male below.
          </p>
        ) : !supported ? (
          <p className="flex items-start gap-2 rounded-lg border border-kincha/40 bg-kincha/10 px-3 py-2.5 text-sm text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-kincha" />
            <span>This browser does not support Web Speech synthesis.</span>
          </p>
        ) : noneAtAll ? (
          <p className="flex items-start gap-2 rounded-lg border border-kincha/40 bg-kincha/10 px-3 py-2.5 text-sm text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-kincha" />
            <span>
              The browser is reporting no speech voices yet. Press <strong>Rescan</strong> after interacting with the page.
            </span>
          </p>
        ) : voices.length === 0 ? (
          <p className="flex items-start gap-2 rounded-lg border border-kincha/40 bg-kincha/10 px-3 py-2.5 text-sm text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-kincha" />
            <span>
              No dedicated {meta.label} voice was detected among the {every.length} browser voices. Install a {meta.label} speech pack in your OS settings for clearer pronunciation.
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Quality varies between voices. Tap one to hear the {meta.label} sample and set it as your default.
          </p>
        )}

        {networkOnly && (
          <p className="flex items-start gap-2 rounded-lg border border-kincha/40 bg-kincha/10 px-3 py-2.5 text-sm text-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-kincha" />
            <span>
              Detected {meta.label} voices are synthesised over the network and may pause when offline. Installing a local OS voice avoids that.
            </span>
          </p>
        )}

        {isElevenLabs && voices.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {voices.map((v) => {
              const active = activeElevenLabsURI === v.voiceURI;
              const genderTitle = v.gender === "male" ? "Male" : "Female";
              return (
                <button
                  key={v.voiceURI}
                  type="button"
                  onClick={() => test(v.voiceURI)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors duration-(--dur-1)",
                    active
                      ? "border-primary bg-primary-tint"
                      : "border-border hover:border-primary hover:bg-accent",
                  )}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/12 text-primary">
                    <Sparkles className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">
                      {genderTitle}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {v.voiceName ?? v.name}
                    </span>
                  </span>
                  {active && <Check className="size-4 shrink-0 text-primary" />}
                  <Volume2 className="size-4 shrink-0 text-muted-foreground" />
                </button>
              );
            })}
          </div>
        )}

        {!isElevenLabs && voices.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">{meta.label} voices</p>
            <ul className="flex flex-col gap-1.5">
              {voices.map((v) => {
                const active = pref === v.voiceURI;
                return (
                  <li key={v.voiceURI}>
                    <button
                      onClick={() => test(v.voiceURI)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors duration-(--dur-1)",
                        active
                          ? "border-primary bg-primary-tint"
                          : "border-border hover:border-primary hover:bg-accent",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-md",
                          v.localService
                            ? "bg-matsuba/12 text-matsuba"
                            : "bg-kincha/12 text-kincha",
                        )}
                        title={v.localService ? "Installed on this device" : "Synthesised over the network"}
                      >
                        {v.localService ? <HardDrive className="size-4" /> : <Wifi className="size-4" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {v.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {v.lang} · {v.localService ? "on this device" : "network"}
                        </span>
                      </span>
                      {active && <Check className="size-4 shrink-0 text-primary" />}
                      <Volume2 className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {pref && (
              <button
                onClick={() => {
                  setPreferredVoiceURI(null, language);
                  setPref(null);
                }}
                className="self-start text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                Use the automatic choice instead
              </button>
            )}
          </div>
        )}

        {!isElevenLabs && every.length > 0 && (
          <div>
            <button
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="flex items-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              <ChevronDown className={cn("size-3 transition-transform duration-(--dur-1)", showAll && "rotate-180")} />
              {showAll ? "Hide" : "Show"} all {every.length} voices on this device
            </button>
            {showAll && (
              <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-border">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-card-muted">
                    <tr>
                      <th className="px-3 py-1.5 text-left font-semibold">Name</th>
                      <th className="px-3 py-1.5 text-left font-semibold">Lang</th>
                      <th className="px-3 py-1.5 text-left font-semibold">Where</th>
                    </tr>
                  </thead>
                  <tbody>
                    {every.map((v) => (
                      <tr
                        key={v.voiceURI}
                        className={cn(
                          "border-t border-border",
                          langPrefix.test(v.lang) && "bg-matsuba/8 font-medium",
                        )}
                      >
                        <td className="px-3 py-1.5 text-foreground">{v.name}</td>
                        <td className="px-3 py-1.5 font-mono text-muted-foreground">{v.lang}</td>
                        <td className="px-3 py-1.5 text-muted-foreground">
                          {v.localService ? "device" : "network"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="voice-rate" className="text-sm font-medium">
              Speaking speed
            </Label>
            <span data-numeric className="text-sm font-semibold text-foreground">
              {rate.toFixed(2)}×
            </span>
          </div>
          <Slider
            id="voice-rate"
            min={0.5}
            max={1.2}
            step={0.05}
            value={[rate]}
            onValueChange={([v]) => { setRateState(v); setRate(v); }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => test()} disabled={!supported}>
            <Volume2 className="size-4" /> Test
          </Button>
          <span lang={language} className={cn("text-sm text-muted-foreground", language === "ja" && "font-jp")}>
            {sample}
          </span>
        </div>

        {failed && (
          <p role="status" className="rounded-lg border border-destructive/35 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {isElevenLabs
              ? "ElevenLabs audio playback failed. Check your API key or quota in .env.local."
              : "That voice failed to speak. Try picking a voice marked \u201Con this device\u201D."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
