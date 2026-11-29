import type { Language } from "@/lib/content/types";

export const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1";

export type VoiceGender = "female" | "male";

export interface CuratedVoice {
  id: string;
  label: string;
  gender: VoiceGender;
  voiceName: string;
}

/**
 * Best-suited curated voices per language (maximum 2: Female and Male),
 * chosen from ElevenLabs voices verified for each language where available.
 * Default selection is the first entry (female).
 */
const CURATED_VOICES: Record<Language, [CuratedVoice, CuratedVoice]> = {
  ja: [
    {
      id: "Xb7hH8MSUJpSbSDYk0k2",
      label: "Female",
      gender: "female",
      voiceName: "Alice",
    },
    {
      id: "JBFqnCBsd6RMkjVDRZzb",
      label: "Male",
      gender: "male",
      voiceName: "George",
    },
  ],
  es: [
    {
      id: "XrExE9yKIg1WjnnlVkGX",
      label: "Female",
      gender: "female",
      voiceName: "Matilda",
    },
    {
      id: "cjVigY5qzO86Huf0OWal",
      label: "Male",
      gender: "male",
      voiceName: "Eric",
    },
  ],
  fr: [
    {
      id: "Xb7hH8MSUJpSbSDYk0k2",
      label: "Female",
      gender: "female",
      voiceName: "Alice",
    },
    {
      id: "JBFqnCBsd6RMkjVDRZzb",
      label: "Male",
      gender: "male",
      voiceName: "George",
    },
  ],
  it: [
    {
      id: "Xb7hH8MSUJpSbSDYk0k2",
      label: "Female",
      gender: "female",
      voiceName: "Alice",
    },
    {
      id: "JBFqnCBsd6RMkjVDRZzb",
      label: "Male",
      gender: "male",
      voiceName: "George",
    },
  ],
};

export function getElevenLabsApiKey(): string | null {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  return key ? key : null;
}

export function getElevenLabsModelId(): string {
  return process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_flash_v2_5";
}

function getEnvVoiceOverride(lang: Language): string | undefined {
  const perLang: Record<Language, string | undefined> = {
    ja: process.env.ELEVENLABS_VOICE_ID_JA?.trim(),
    es: process.env.ELEVENLABS_VOICE_ID_ES?.trim(),
    fr: process.env.ELEVENLABS_VOICE_ID_FR?.trim(),
    it: process.env.ELEVENLABS_VOICE_ID_IT?.trim(),
  };
  return perLang[lang] || process.env.ELEVENLABS_VOICE_ID?.trim() || undefined;
}

export function getCuratedVoicesForLanguage(lang: Language): CuratedVoice[] {
  const pair = CURATED_VOICES[lang];
  const override = getEnvVoiceOverride(lang);
  if (!override) return pair;
  // If an explicit env override is set and isn't already one of the two, use it as the sole voice.
  const match = pair.find((v) => v.id === override);
  if (match) {
    return match.id === pair[0].id ? pair : [pair[1], pair[0]];
  }
  return [
    {
      id: override,
      label: "Default",
      gender: "female",
      voiceName: "Configured",
    },
  ];
}

export function getDefaultVoiceId(lang: Language): string {
  return getCuratedVoicesForLanguage(lang)[0].id;
}

export function isAllowedVoiceId(lang: Language, voiceId: string): boolean {
  return getCuratedVoicesForLanguage(lang).some((v) => v.id === voiceId);
}
