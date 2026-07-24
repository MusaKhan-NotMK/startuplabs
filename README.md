## OpenRouter integration

This scaffold includes a simple OpenRouter provider adapter and wiring to the `/api/chat/submit` endpoint.

Environment variables
- `OPENROUTER_API_KEY` (required to call OpenRouter in dev)
- `OPENROUTER_API_URL` (optional) — defaults to `https://api.openrouter.ai/v1/chat/completions`
- `OPENROUTER_MODEL` (optional) — defaults to `gpt-4o-mini` in the adapter

If you do not set `OPENROUTER_API_KEY`, the endpoint will fall back to mocked responses so the UI continues to work.

How to test locally
1. Set the env var in your `.env` file:

   OPENROUTER_API_KEY="sk-..."

2. Install deps and run dev server:

   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   DEV_SEED_PASSWORD="your-dev-pass" npx ts-node --esm prisma/seed.ts
   npm run dev

3. Open http://localhost:3000/chat and submit a question. When `OPENROUTER_API_KEY` is present, the scaffold will make a real request to OpenRouter and include the provider response in the returned JSON.

Notes
- The adapter is intentionally minimal — it attempts to handle common OpenRouter response shapes but may need tweaks for different models or API versions.
- Keep your API keys in environment variables and never commit them to source control.
