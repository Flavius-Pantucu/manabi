import { ok, route } from "@/lib/api/respond";
import {
  fetchElevenLabsVoices,
  getDefaultVoiceId,
  getElevenLabsApiKey,
  getElevenLabsModelId,
} from "@/lib/tts/elevenlabs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const apiKey = getElevenLabsApiKey();
  const defaultVoices = {
    ja: getDefaultVoiceId("ja"),
    es: getDefaultVoiceId("es"),
    fr: getDefaultVoiceId("fr"),
    it: getDefaultVoiceId("it"),
  };

  if (!apiKey) {
    return ok({
      configured: false,
      modelId: getElevenLabsModelId(),
      defaultVoices,
      voices: [],
    });
  }

  try {
    const voices = await fetchElevenLabsVoices(apiKey);
    return ok({
      configured: true,
      modelId: getElevenLabsModelId(),
      defaultVoices,
      voices,
    });
  } catch (err) {
    console.error("ElevenLabs voices lookup error", err);
    // Synthesis may still succeed using default voice IDs even if voices_read is restricted.
    return ok({
      configured: true,
      modelId: getElevenLabsModelId(),
      defaultVoices,
      voices: [],
    });
  }
});
