### Gemini integration

I added a minimal Gemini adapter at `src/server/providers/gemini.ts` and parallelized provider calls in `/api/chat/submit` so both OpenRouter and Gemini (when configured) are invoked concurrently.

Environment variables
- `GEMINI_API_KEY` (optional) — API key for Gemini-compatible endpoint
- `GEMINI_API_URL` (optional) — defaults to a placeholder `https://api.gemini.example/v1/chat/completions`
- `GEMINI_MODEL` (optional) — model name to request

If `GEMINI_API_KEY` is not present, the endpoint will still function using the existing OpenRouter adapter or mocked fallbacks.

How to test Gemini locally
1. Set `GEMINI_API_KEY` (and optionally `GEMINI_API_URL`) in your `.env`.
2. Restart dev server and call the chat endpoint via the UI at `/chat`.

Notes
- The Gemini adapter is generic and may need tweaks depending on the actual Gemini API you plan to call (Vertex AI, Google Cloud, or other proxies). Adjust `GEMINI_API_URL` and request/response handling as needed.
