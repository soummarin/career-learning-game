# Architecture
- Keep private profile and raw membership reads owner-only; authenticated public rankings use explicitly limited projections, so career goals and settings never leak through leaderboard access.
- Structured roadmap and story generation use the AI SDK with the OpenAI-compatible provider configured by `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL`, and validate complete output before replacing existing progress, to avoid losing a saved journey on an AI failure.
