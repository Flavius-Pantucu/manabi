import { z } from "zod";
import { ApiError, readJson, route } from "@/lib/api/respond";
import { requireUser } from "@/lib/auth/guard";
import {
  ELEVENLABS_BASE_URL,
  getDefaultVoiceId,
  getElevenLabsApiKey,
  getElevenLabsModelId,
  isAllowedVoiceId,
} from "@/lib/tts/elevenlabs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  text: z.string().trim().min(1).max(2000),
  lang: z.enum(["ja", "es", "fr", "it"]).default("ja"),
  voiceId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{8,64}$/, "Invalid voice ID")
    .optional(),
});

const MAX_CACHE_ENTRIES = 200;
const audioCache = new Map<string, ArrayBuffer>();

function getCachedAudio(key: string): ArrayBuffer | undefined {
  const hit = audioCache.get(key);
  if (!hit) return undefined;
  // Refresh LRU order.
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit;
}

function setCachedAudio(key: string, buf: ArrayBuffer) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    if (oldest) audioCache.delete(oldest);
  }
  audioCache.set(key, buf);
}

export const POST = route(async (req: Request) => {
  // Every miss spends ElevenLabs credits. Signed-out clients get the browser voice.
  await requireUser();

  const apiKey = getElevenLabsApiKey();
  if (!apiKey) {
    throw new ApiError(
      503,
      "tts_unconfigured",
      "ELEVENLABS_API_KEY is not configured.",
    );
  }

  const parsed = BodySchema.parse(await readJson(req));
  const voiceId =
    parsed.voiceId && isAllowedVoiceId(parsed.lang, parsed.voiceId)
      ? parsed.voiceId
      : getDefaultVoiceId(parsed.lang);
  const modelId = getElevenLabsModelId();
  const cacheKey = `${voiceId}:${modelId}:${parsed.lang}:${parsed.text}`;

  const cached = getCachedAudio(cacheKey);
  if (cached) {
    return new Response(cached.slice(0), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
        "X-TTS-Cache": "HIT",
      },
    });
  }

  const upstream = await fetch(
    `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: parsed.text,
        model_id: modelId,
        language_code: parsed.lang,
      }),
    },
  );

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    console.error("ElevenLabs TTS error", upstream.status, detail.slice(0, 300));
    throw new ApiError(
      upstream.status === 429 ? 429 : 502,
      "tts_upstream_error",
      "Failed to synthesize speech.",
    );
  }

  const buf = await upstream.arrayBuffer();
  if (buf.byteLength > 0 && buf.byteLength <= 1_500_000) {
    setCachedAudio(cacheKey, buf);
  }

  return new Response(buf, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "private, max-age=86400",
      "X-TTS-Cache": "MISS",
    },
  });
});
