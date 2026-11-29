import type { Language } from "@/lib/content/types";

export const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1";

/**
 * Default verified multilingual voices per language from ElevenLabs' standard
 * premade catalog, overridable via environment variables.
 */
const DEFAULT_VOICE_IDS: Record<Language, string> = {
  ja: "Xb7hH8MSUJpSbSDYk0k2", // Alice — verified ja, fr, it
  es: "EXAVITQu4vr4xnSDxMaL", // Sarah — verified es, fr
  fr: "Xb7hH8MSUJpSbSDYk0k2", // Alice
  it: "Xb7hH8MSUJpSbSDYk0k2", // Alice
};

export function getElevenLabsApiKey(): string | null {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  return key ? key : null;
}

export function getElevenLabsModelId(): string {
  return process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_flash_v2_5";
}

export function getDefaultVoiceId(lang: Language): string {
  const perLang: Record<Language, string | undefined> = {
    ja: process.env.ELEVENLABS_VOICE_ID_JA?.trim(),
    es: process.env.ELEVENLABS_VOICE_ID_ES?.trim(),
    fr: process.env.ELEVENLABS_VOICE_ID_FR?.trim(),
    it: process.env.ELEVENLABS_VOICE_ID_IT?.trim(),
  };
  return (
    perLang[lang] ||
    process.env.ELEVENLABS_VOICE_ID?.trim() ||
    DEFAULT_VOICE_IDS[lang]
  );
}

export interface ElevenLabsVoiceSummary {
  id: string;
  name: string;
  category: string;
  previewUrl?: string;
  labels: Record<string, string>;
  verifiedLanguages: string[];
}

interface RawElevenLabsVoice {
  voice_id: string;
  name: string;
  category?: string;
  preview_url?: string;
  labels?: Record<string, string>;
  verified_languages?: Array<{ language?: string }>;
}

const VOICES_TTL_MS = 5 * 60_000;
let voicesCache: { at: number; voices: ElevenLabsVoiceSummary[] } | null = null;

export async function fetchElevenLabsVoices(
  apiKey: string,
): Promise<ElevenLabsVoiceSummary[]> {
  if (voicesCache && Date.now() - voicesCache.at < VOICES_TTL_MS) {
    return voicesCache.voices;
  }

  const res = await fetch(`${ELEVENLABS_BASE_URL}/voices`, {
    headers: { "xi-api-key": apiKey },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`ElevenLabs voices request failed (${res.status})`);
  }

  const data = (await res.json()) as { voices?: RawElevenLabsVoice[] };
  const voices = (data.voices ?? []).map((v) => ({
    id: v.voice_id,
    name: v.name,
    category: v.category ?? "premade",
    previewUrl: v.preview_url,
    labels: v.labels ?? {},
    verifiedLanguages: Array.from(
      new Set(
        (v.verified_languages ?? [])
          .map((l) => l.language)
          .filter((l): l is string => Boolean(l)),
      ),
    ),
  }));

  voicesCache = { at: Date.now(), voices };
  return voices;
}
