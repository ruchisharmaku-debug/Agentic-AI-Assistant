# Agentic Deep Researcher

A full-stack AI research assistant that turns any technical question into a structured, citation-backed research report — grounded in live web search and resilient to LLM provider outages through an automatic multi-provider fallback cascade.

## The Problem

Asking a standard LLM chatbot a technical research question has three recurring failure modes:

1. **Stale or hallucinated information** — the model answers from frozen training data with no way to verify claims against current sources.
2. **Single point of failure** — when the underlying model provider hits a rate limit or an outage, the entire application goes down until the developer manually intervenes.
3. **Unstructured output** — long technical answers arrive as a wall of text with no tables, no citations, and no visual structure, making them hard to use as an actual reference document.

Agentic Deep Researcher addresses all three: every answer is grounded in real-time web search with clickable source citations, the backend automatically fails over to a secondary LLM provider if the primary one is unavailable, and every report is formatted with headings, comparison tables, LaTeX math, and code-fenced diagrams.

## Key Features

- **Live web-grounded research** — every query triggers a real-time search via the Tavily Search API; the model is instructed to synthesize its answer strictly from the retrieved sources rather than from memory alone.
- **Automatic multi-provider failover (cascade)** — the backend tries Google Gemini first. If Gemini returns a rate-limit (429) or server-busy (503) error, it transparently falls back to Groq (running an open-weight model) using the same prompt, with zero disruption to the user's request.
- **Real-time token streaming** — responses stream token-by-token to the UI over Server-Sent Events (SSE), with distinct event channels for execution steps, retrieved sources, and generated text.
- **Verified source attribution** — retrieved sources are deduplicated and rendered as clickable, numbered citation badges, matched to inline `[1]`, `[2]` references in the generated report.
- **Structured technical output** — a dedicated formatting contract in the system prompt enforces markdown tables for comparisons, `$$...$$` LaTeX for mathematical formulas (rendered client-side with KaTeX), and fenced code blocks for ASCII architecture diagrams.
- **Resilient retry logic** — the Gemini client itself retries transient `503` errors up to three times with backoff before the cascade escalates to the secondary provider.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS v4 (custom theme tokens via `@theme`) |
| Markdown rendering | `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex` |
| Backend | Node.js + Express |
| Primary LLM | Google Gemini (`@google/generative-ai`) |
| Fallback LLM | Groq (OpenAI-compatible streaming API) |
| Web search | Tavily Search API |
| Realtime transport | Server-Sent Events (SSE) |

## Architecture

```
┌────────────┐      POST /api/research       ┌──────────────────┐
│  React UI  │ ─────────────────────────────▶ │  Express Backend │
│ (SSE client)│ ◀───────────────────────────  │                  │
└────────────┘   event: step / sources / token└────────┬─────────┘
                                                          │
                                              ┌───────────▼───────────┐
                                              │   Tavily Web Search   │
                                              │  (live source lookup) │
                                              └───────────┬───────────┘
                                                          │
                                              ┌───────────▼───────────┐
                                              │   Cascade Service     │
                                              │  Gemini → (on 429/503)│
                                              │       → Groq          │
                                              └────────────────────────┘
```

## Folder Structure

```
Agentic AI/
├── backend/
│   └── src/
│       ├── config/
│       │   ├── gemini.config.js       # Gemini client initialization
│       │   └── groq.config.js         # Groq API config and model selection
│       ├── controllers/
│       │   └── research.controller.js
│       ├── middlewares/
│       │   ├── errorHandler.middleware.js
│       │   └── validateQuery.middleware.js
│       ├── routes/
│       │   └── research.routes.js
│       ├── services/
│       │   ├── agent.service.js       # Gemini streaming + retry logic
│       │   ├── groq.service.js        # Groq streaming adapter (OpenAI-compatible SSE)
│       │   ├── cascade.service.js     # Provider fallback orchestration
│       │   └── tavily.service.js      # Live web search integration
│       ├── app.js                     # Express app, /api/research pipeline
│       └── server.js
│
└── frontend/
    └── src/
        └── features/
            └── research/
                ├── components/
                │   └── Message.jsx    # Markdown/LaTeX/table rendering per message
                ├── hooks/
                │   └── useResearch.js # SSE client, streaming state management
                ├── pages/
                │   └── ResearchPage.jsx
                └── services/
                    └── research.api.js
```

## How the Fallback Cascade Works

```javascript
export async function getResearchStream(prompt, sendEvent) {
  try {
    return await getGeminiStream(prompt);
  } catch (err) {
    const isRateLimit = err?.status === 429;
    const isHighDemand = err?.status === 503;

    if (isRateLimit || isHighDemand) {
      sendEvent("step", { message: "Primary model busy — switching to backup model..." });
      return await getGroqStream(prompt);
    }

    throw err; // Genuine errors (e.g. invalid API key) are not masked by a fallback
  }
}
```

This was validated against a real Gemini `503` outage during development — the backend automatically switched providers mid-session and completed the request without any manual intervention or dropped user request.

## API

**`POST /api/research`**

Request body:
```json
{ "query": "Compare RAG vs Fine-tuning for production LLMs" }
```

Response: `text/event-stream`, with three event types:

| Event | Payload | Purpose |
|---|---|---|
| `step` | `{ "message": string }` | Execution progress updates (e.g. "Querying live web sources...") |
| `sources` | `{ "sources": [{ "title": string, "url": string }] }` | Deduplicated, verified sources for the current query |
| `token` | `{ "text": string }` | Streamed chunks of the generated report |

## Local Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd "Agentic AI"

# Backend
cd backend
npm install
# create a .env file (see Environment Variables below)
npm run dev

# Frontend (in a separate terminal)
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside `backend/`:

```
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

## Known Limitations & Roadmap

This project is under active development. Current limitations, tracked as next steps:

- **No multi-turn context**: each query is currently treated as an independent research request; the backend does not yet carry conversation history into follow-up questions.
- **Single-pass retrieval**: the agent performs one web search per query. A self-reflection step that identifies information gaps and issues a targeted follow-up search is planned but not yet implemented.
- **No persistent storage**: research sessions exist only in browser memory and are lost on refresh.

## Author

**Ruchi Sharma**
Final-year B.Tech (CSE — AI & Data Science), Khwaja Moinuddin Chishti Language University, Lucknow
[GitHub](https://github.com/ruchisharmaku-debug)
