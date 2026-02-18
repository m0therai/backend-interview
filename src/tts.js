const TTS_API_URL = process.env.TTS_API_URL || 'https://api.tts-service.com/v1/synthesize';

/**
 * Convert text to speech audio.
 *
 * API contract:
 *   POST {TTS_API_URL}
 *   Headers: { "Content-Type": "application/json" }
 *   Body: { "text": "...", "voice": "alloy" }
 *   Response: { "audio_url": "https://...", "duration_seconds": 4.2 }
 *
 * Available voices: "alloy", "echo", "nova", "shimmer"
 * Throws on failure.
 */
export async function synthesize(text, voice = 'alloy') {
  // TODO: implement
}
