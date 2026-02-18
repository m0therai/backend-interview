# Backend Interview Challenge

A small Express notes API with three exercises. Each has a pre-written test suite — your goal is to make the tests pass.

## Setup

```bash
npm install
```

## Exercise 1: Debug the API (~15 min)

**Rules: No AI tools, no Copilot, no ChatGPT. Just you and the code.**

There are three bugs in the existing API. Run the tests to see what's failing:

```bash
npm run test:debug
```

Find and fix the bugs. Talk through your thought process as you go.

---

## Exercise 2: Add Text-to-Speech (~15 min)

**Rules: Use whatever AI tools you like.**

Add a `POST /notes/:id/audio` endpoint that converts a note's content to speech using an external TTS API.

- There's a stubbed-out service in `src/tts.js` with the API contract documented
- Implement the `synthesize` function and wire up the new route
- Should accept an optional `voice` parameter in the request body
- Handle errors gracefully (TTS service down shouldn't crash the app)
- Require authentication

```bash
npm run test:feature
```

Read the stub, read the tests, build it out.

---

## Exercise 3: Fix the LLM Integration (~15 min)

**Rules: Use whatever AI tools you like.**

The `/notes/:id/summarize` endpoint calls an LLM but the configuration and prompt have problems. The tests mock the LLM SDK and check what your code sends to it.

```bash
npm run test:llm
```

Look at `src/llm.js`, read the test expectations, and fix the issues. Be ready to explain your choices (model, temperature, prompt structure).

---

## Bonus: Production Readiness (~10 min)

**If we have time.** Rules: Use whatever AI tools you like.

This API is going to production. Make the tests pass, then let's talk about what else you'd change.

- Add pagination to `GET /notes` (limit/offset with metadata)
- Tighten up input validation on `POST /notes`

```bash
npm run test:production
```

After the tests pass, be ready to discuss: rate limiting, caching, monitoring, error handling at scale — whatever you'd want before deploying this.
