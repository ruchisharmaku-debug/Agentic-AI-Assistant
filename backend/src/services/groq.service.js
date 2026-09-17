import { GROQ_API_KEY, GROQ_MODEL, GROQ_ENDPOINT } from "../config/groq.config.js";

// Groq's streaming format is OpenAI-style (SSE lines: "data: {...}").
// This is shaped to match Gemini's stream interface (a .text() method on each chunk),
// so app.js's existing "for await (chunk of stream) { chunk.text() }" loop works
// without any changes, regardless of which provider is active.
export async function getGroqStream(prompt) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing — cannot use fallback provider.");
  }

  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
      stream: true,
      max_tokens: 8000,
    }),
  });

  if (!response.ok || !response.body) {
    const errText = await response.text().catch(() => "");
    const err = new Error(`Groq request failed: ${response.status} ${errText}`);
    err.status = response.status;
    throw err;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");

  async function* streamGenerator() {
    let buffer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;

        const payload = trimmed.replace("data: ", "");
        if (payload === "[DONE]") return;

        try {
          const parsed = JSON.parse(payload);
          const text = parsed?.choices?.[0]?.delta?.content || "";
          if (text) {
            yield { text: () => text };
          }
        } catch {
          // Partial/malformed JSON chunk — ignore it, the next chunk usually completes it
        }
      }
    }
  }

  return streamGenerator();
}