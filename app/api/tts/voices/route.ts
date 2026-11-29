import { ok, route } from "@/lib/api/respond";
import { LANGUAGES } from "@/lib/language-utils";
import {
  getCuratedVoicesForLanguage,
  getDefaultVoiceId,
  getElevenLabsApiKey,
  getElevenLabsModelId,
} from "@/lib/tts/elevenlabs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const apiKey = getElevenLabsApiKey();
  const defaultVoices = Object.fromEntries(
    LANGUAGES.map((lang) => [lang, getDefaultVoiceId(lang)]),
  );
  const voicesByLang = Object.fromEntries(
    LANGUAGES.map((lang) => [lang, getCuratedVoicesForLanguage(lang)]),
  );

  return ok({
    configured: Boolean(apiKey),
    modelId: getElevenLabsModelId(),
    defaultVoices,
    voicesByLang,
  });
});
