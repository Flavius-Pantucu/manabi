"use client";

/**
 * Speech playback powered by ElevenLabs (`/api/tts`), with browser
 * `speechSynthesis` fallback when ElevenLabs is not configured or unavailable.
 */

export type SpeechLanguage = "es" | "fr" | "it" | "ja";
export type VoiceStatus = "unsupported" | "pending" | "available" | "none";
export type TtsProvider = "pending" | "elevenlabs" | "browser";

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  source: "elevenlabs" | "browser";
  category?: string;
  labels?: Record<string, string>;
  verifiedLanguages?: string[];
}

interface RemoteVoicePayload {
  id: string;
  name: string;
  category?: string;
  previewUrl?: string;
  labels?: Record<string, string>;
  verifiedLanguages?: string[];
}

interface VoicesApiResponse {
  configured: boolean;
  modelId?: string;
  defaultVoices?: Record<SpeechLanguage, string>;
  voices?: RemoteVoicePayload[];
}

const PREF_KEY = "manabi.voiceURI";
const RATE_KEY = "manabi.voiceRate";
const ELEVENLABS_URI_PREFIX = "elevenlabs:";
const MAX_CLIENT_CACHE = 150;

let browserVoices: SpeechSynthesisVoice[] = [];
let elevenLabsState: "idle" | "loading" | "configured" | "unconfigured" = "idle";
let elevenLabsModelId = "eleven_flash_v2_5";
let elevenLabsDefaults: Record<SpeechLanguage, string> = {
  ja: "Xb7hH8MSUJpSbSDYk0k2",
  es: "EXAVITQu4vr4xnSDxMaL",
  fr: "Xb7hH8MSUJpSbSDYk0k2",
  it: "Xb7hH8MSUJpSbSDYk0k2",
};
let elevenLabsVoices: RemoteVoicePayload[] = [];

let listeners: (() => void)[] = [];
let bound = false;
let polling = false;

let playbackSeq = 0;
let activeAudio: HTMLAudioElement | null = null;
const blobUrlCache = new Map<string, string>();
const inflightFetches = new Map<string, Promise<string>>();

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  return window.speechSynthesis ?? null;
}

function notify() {
  listeners.forEach((f) => f());
}

function refreshBrowserVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  const v = s.getVoices();
  if (v.length) browserVoices = v;
  return browserVoices;
}

function startBrowserPolling() {
  const s = synth();
  if (polling || !s) return;
  polling = true;
  let tries = 0;
  const tick = () => {
    const before = browserVoices.length;
    refreshBrowserVoices();
    if (browserVoices.length !== before) notify();
    if (browserVoices.length === 0 && ++tries < 25) {
      setTimeout(tick, tries < 10 ? 100 : 300);
    } else {
      polling = false;
    }
  };
  tick();
}

async function loadElevenLabsVoices() {
  if (typeof window === "undefined") return;
  if (elevenLabsState === "loading" || elevenLabsState === "configured") return;
  elevenLabsState = "loading";
  try {
    const res = await fetch("/api/tts/voices", { cache: "no-store" });
    if (!res.ok) {
      elevenLabsState = "unconfigured";
      notify();
      return;
    }
    const data = (await res.json()) as VoicesApiResponse;
    if (data.modelId) elevenLabsModelId = data.modelId;
    if (data.defaultVoices) elevenLabsDefaults = data.defaultVoices;
    elevenLabsVoices = data.voices ?? [];
    elevenLabsState = data.configured ? "configured" : "unconfigured";
  } catch {
    elevenLabsState = "unconfigured";
  }
  notify();
}

function bind() {
  if (typeof window === "undefined") return;
  if (!bound) {
    bound = true;
    const s = synth();
    if (s) {
      s.addEventListener("voiceschanged", () => {
        refreshBrowserVoices();
        notify();
      });
      refreshBrowserVoices();
      if (browserVoices.length === 0) startBrowserPolling();
    }
    void loadElevenLabsVoices();
  }
}

export function refreshVoices(): void {
  bind();
  if (elevenLabsState !== "loading") {
    elevenLabsState = "idle";
    void loadElevenLabsVoices();
  }
  refreshBrowserVoices();
  notify();
}

export function onVoicesReady(fn: () => void): () => void {
  bind();
  if (browserVoices.length === 0) startBrowserPolling();
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((f) => f !== fn);
  };
}

export function getTtsProvider(): TtsProvider {
  bind();
  if (elevenLabsState === "configured") return "elevenlabs";
  if (elevenLabsState === "unconfigured") return "browser";
  return "pending";
}

export function getElevenLabsModelName(): string {
  return elevenLabsModelId;
}

function toBrowserVoiceOption(v: SpeechSynthesisVoice): VoiceOption {
  return {
    voiceURI: v.voiceURI,
    name: v.name,
    lang: v.lang,
    localService: v.localService,
    source: "browser",
  };
}

function toElevenLabsVoiceOption(
  v: RemoteVoicePayload,
  lang?: SpeechLanguage,
): VoiceOption {
  const verified = v.verifiedLanguages ?? [];
  const supportsLang = lang ? verified.includes(lang) : false;
  return {
    voiceURI: `${ELEVENLABS_URI_PREFIX}${v.id}`,
    name: v.name,
    lang: supportsLang && lang ? lang : verified[0] ?? v.labels?.language ?? "multilingual",
    localService: false,
    source: "elevenlabs",
    category: v.category,
    labels: v.labels,
    verifiedLanguages: verified,
  };
}

function listElevenLabsVoicesForLanguage(lang: SpeechLanguage): VoiceOption[] {
  const defaultId = elevenLabsDefaults[lang];
  if (elevenLabsVoices.length === 0) {
    return [
      {
        voiceURI: `${ELEVENLABS_URI_PREFIX}${defaultId}`,
        name: "ElevenLabs Default",
        lang,
        localService: false,
        source: "elevenlabs",
        verifiedLanguages: [lang],
      },
    ];
  }

  const score = (v: RemoteVoicePayload) => {
    let s = 0;
    if (v.id === defaultId) s += 1000;
    if (v.verifiedLanguages?.includes(lang)) s += 200;
    if (v.labels?.use_case === "informative_educational") s += 30;
    if (v.labels?.use_case === "conversational") s += 20;
    return s;
  };

  return [...elevenLabsVoices]
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))
    .map((v) => toElevenLabsVoiceOption(v, lang));
}

/** Matches ja, ja-JP, ja_JP and regional extensions; never en-*. */
const IS_JA = /^ja(-|_|$)/i;
const IS_ES = /^es(-|_|$)/i;
const IS_FR = /^fr(-|_|$)/i;
const IS_IT = /^it(-|_|$)/i;

function listBrowserVoicesForLanguage(lang: SpeechLanguage): VoiceOption[] {
  const re = lang === "es" ? IS_ES : lang === "fr" ? IS_FR : lang === "it" ? IS_IT : IS_JA;
  const preferredRe =
    lang === "es"
      ? /^es(-|_)(ES|MX|US|419)$/i
      : lang === "fr"
        ? /^fr(-|_)(FR|CA)$/i
        : lang === "it"
          ? /^it(-|_)(IT|CH)$/i
          : /^ja(-|_)JP$/i;

  const score = (v: SpeechSynthesisVoice) => {
    let s = 0;
    const n = v.name.toLowerCase();
    if (/natural|neural|premium|enhanced|siri|wavenet/.test(n)) s += 100;
    else if (n.includes("google")) s += 60;
    if (preferredRe.test(v.lang)) s += 30;
    if (v.localService) s += 10;
    if (/compact|espeak/.test(n)) s -= 50;
    return s;
  };

  return refreshBrowserVoices()
    .filter((v) => re.test(v.lang))
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))
    .map(toBrowserVoiceOption);
}

/** Every voice available — ElevenLabs voices first when configured, plus device voices. */
export function allVoices(): VoiceOption[] {
  bind();
  const el =
    elevenLabsState === "configured"
      ? elevenLabsVoices.map((v) => toElevenLabsVoiceOption(v))
      : [];
  const local = [...refreshBrowserVoices()]
    .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name))
    .map(toBrowserVoiceOption);
  return [...el, ...local];
}

export function listVoicesForLanguage(lang: SpeechLanguage = "ja"): VoiceOption[] {
  bind();
  if (elevenLabsState === "configured") {
    return listElevenLabsVoicesForLanguage(lang);
  }
  return listBrowserVoicesForLanguage(lang);
}

export function listJapaneseVoices(): VoiceOption[] {
  return listVoicesForLanguage("ja");
}

export function voiceStatus(): VoiceStatus {
  bind();
  if (elevenLabsState === "configured") return "available";
  if (elevenLabsState === "idle" || elevenLabsState === "loading") {
    return "pending";
  }
  if (!synth()) return "unsupported";
  const all = refreshBrowserVoices();
  if (all.length === 0) return "pending";
  return listJapaneseVoices().length > 0 ? "available" : "none";
}

// ── preference ──────────────────────────────────────────────────────────────

const prefKey = (lang: SpeechLanguage = "ja") =>
  lang === "ja" ? PREF_KEY : `${PREF_KEY}.${lang}`;

export function getPreferredVoiceURI(lang: SpeechLanguage = "ja"): string | null {
  try {
    return localStorage.getItem(prefKey(lang));
  } catch {
    return null;
  }
}

export function setPreferredVoiceURI(
  uri: string | null,
  lang: SpeechLanguage = "ja",
) {
  try {
    if (uri) localStorage.setItem(prefKey(lang), uri);
    else localStorage.removeItem(prefKey(lang));
  } catch {
    /* private mode — the session default still applies */
  }
  notify();
}

export function getRate(): number {
  try {
    const v = Number(localStorage.getItem(RATE_KEY));
    return Number.isFinite(v) && v >= 0.5 && v <= 1.2 ? v : 0.9;
  } catch {
    return 0.9;
  }
}

export function setRate(r: number) {
  try {
    localStorage.setItem(RATE_KEY, String(r));
  } catch {
    /* ignore */
  }
}

function resolveElevenLabsVoiceId(lang: SpeechLanguage): string {
  const pref = getPreferredVoiceURI(lang);
  if (pref?.startsWith(ELEVENLABS_URI_PREFIX)) {
    const id = pref.slice(ELEVENLABS_URI_PREFIX.length);
    if (
      elevenLabsVoices.length === 0 ||
      elevenLabsVoices.some((v) => v.id === id)
    ) {
      return id;
    }
  }
  return elevenLabsDefaults[lang];
}

export function resolveVoice(lang: SpeechLanguage = "ja"): SpeechSynthesisVoice | undefined {
  const list = listBrowserVoicesForLanguage(lang);
  if (!list.length) return undefined;

  const pref = getPreferredVoiceURI(lang);
  const raw = refreshBrowserVoices();
  if (pref && !pref.startsWith(ELEVENLABS_URI_PREFIX)) {
    const match = raw.find((v) => v.voiceURI === pref);
    if (match) return match;
  }
  const firstURI = list[0]?.voiceURI;
  return raw.find((v) => v.voiceURI === firstURI);
}

/** True when the only Japanese voices available are synthesised over the network. */
export function onlyNetworkVoices(): boolean {
  const ja = listJapaneseVoices();
  return ja.length > 0 && ja.every((v) => !v.localService);
}

// ── speaking ────────────────────────────────────────────────────────────────

export interface SpeakOptions {
  rate?: number;
  lang?: SpeechLanguage;
  onEnd?: () => void;
  onUnavailable?: () => void;
}

function stopCurrentAudio() {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.removeAttribute("src");
    activeAudio.load();
    activeAudio = null;
  }
}

function cacheBlobUrl(key: string, url: string) {
  if (blobUrlCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = blobUrlCache.get(oldestKey);
      blobUrlCache.delete(oldestKey);
      if (oldestUrl) URL.revokeObjectURL(oldestUrl);
    }
  }
  blobUrlCache.set(key, url);
}

async function fetchElevenLabsAudioUrl(
  text: string,
  lang: SpeechLanguage,
  voiceId: string,
): Promise<string> {
  const key = `${lang}:${voiceId}:${text}`;
  const cached = blobUrlCache.get(key);
  if (cached) {
    blobUrlCache.delete(key);
    blobUrlCache.set(key, cached);
    return cached;
  }

  const inflight = inflightFetches.get(key);
  if (inflight) return inflight;

  const task = (async () => {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang, voiceId }),
    });
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    cacheBlobUrl(key, url);
    return url;
  })().finally(() => {
    inflightFetches.delete(key);
  });

  inflightFetches.set(key, task);
  return task;
}

function speakWithBrowser(text: string, opts: SpeakOptions = {}): boolean {
  const s = synth();
  if (!s) {
    opts.onUnavailable?.();
    return false;
  }

  const lang = opts.lang ?? "ja";
  const voice = resolveVoice(lang);
  if (!voice) {
    if (lang === "es" || lang === "fr" || lang === "it") {
      s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "es" ? "es-ES" : lang === "fr" ? "fr-FR" : "it-IT";
      u.rate = opts.rate ?? getRate();
      u.pitch = 1;
      u.onend = () => opts.onEnd?.();
      s.speak(u);
      return true;
    }
    opts.onUnavailable?.();
    return false;
  }

  s.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang =
    voice.lang ||
    (lang === "es" ? "es-ES" : lang === "fr" ? "fr-FR" : lang === "it" ? "it-IT" : "ja-JP");
  u.rate = opts.rate ?? getRate();
  u.pitch = 1;
  u.onend = () => opts.onEnd?.();
  u.onerror = (e) => {
    if (e.error === "canceled" || e.error === "interrupted") return;
    opts.onUnavailable?.();
  };

  s.speak(u);
  return true;
}

/**
 * Speak text using ElevenLabs (with browser speechSynthesis fallback when
 * ElevenLabs is not configured or fails).
 */
export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (typeof window === "undefined") return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  bind();
  const lang = opts.lang ?? "ja";
  const rate = Math.min(1.2, Math.max(0.5, opts.rate ?? getRate()));

  playbackSeq += 1;
  const mySeq = playbackSeq;

  stopCurrentAudio();
  synth()?.cancel();

  if (elevenLabsState === "unconfigured") {
    return speakWithBrowser(trimmed, opts);
  }

  // Create Audio synchronously inside the click gesture so Safari preserves playback permission.
  const audio = new Audio();
  audio.preload = "auto";
  activeAudio = audio;

  const voiceId = resolveElevenLabsVoiceId(lang);

  void fetchElevenLabsAudioUrl(trimmed, lang, voiceId)
    .then(async (url) => {
      if (mySeq !== playbackSeq || activeAudio !== audio) return;
      audio.src = url;
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        opts.onEnd?.();
      };
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        if (mySeq === playbackSeq) {
          speakWithBrowser(trimmed, opts);
        }
      };
      await audio.play();
    })
    .catch(() => {
      if (mySeq !== playbackSeq) return;
      if (activeAudio === audio) activeAudio = null;
      speakWithBrowser(trimmed, opts);
    });

  return true;
}

export function stopSpeaking() {
  playbackSeq += 1;
  stopCurrentAudio();
  synth()?.cancel();
}

/** Human-readable reason, for the tooltip on a disabled audio control. */
export const VOICE_HELP: Record<VoiceStatus, string> = {
  unsupported: "This browser has no speech synthesis.",
  pending: "Loading voices…",
  available: "Play pronunciation",
  none:
    "No Japanese voice is installed on this device, so pronunciation is off. " +
    "macOS: System Settings → Accessibility → Spoken Content → System Voice → " +
    "Manage Voices, and add a Japanese voice. Windows: Settings → Time & " +
    "language → Language → add Japanese with its speech pack. Linux: install a " +
    "ja-JP voice for espeak-ng or your speech-dispatcher backend.",
};
