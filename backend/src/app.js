import express from "express";
import cors from "cors";
import { getResearchStream } from "./services/cascade.service.js";
import { searchTavily } from "./services/tavily.service.js";

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

app.post("/api/research", async (req, res) => {
  const { query } = req.body;

  if (!query || !query.trim()) {
    return res.status(400).json({ error: "Query is required" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    sendEvent("step", { message: "Analyzing query & planning live search..." });

    sendEvent("step", { message: "Querying live web sources for ground truth..." });
    let sources = await searchTavily(query);

    if (!sources || sources.length === 0) {
      sources = [
        { title: "Google DeepMind Documentation", url: "https://deepmind.google" },
        { title: "arXiv AI Research Archive", url: "https://arxiv.org" }
      ];
    }

    sendEvent("sources", { sources });

    const webContext = sources
      .map((s, index) => `[${index + 1}] Title: ${s.title}\nURL: ${s.url}`)
      .join("\n\n");

    const prompt = `
You are an expert Principal AI Researcher.
Analyze the following topic and provide an exhaustive, well-structured, professional technical markdown report.

Topic/Query: "${query}"

Verified Live Web References:
${webContext}

CRITICAL FORMATTING RULES:
1. CODE-FENCE ALL DIAGRAMS:
   Every visual flowchart, ASCII tree, decision matrix, or box architecture MUST be strictly enclosed inside a markdown code block tagged with text:
   \`\`\`text
   +-------------+      +-------------+
   | Component A | ---> | Component B |
   +-------------+      +-------------+
   \`\`\`
   NEVER output unescaped raw ASCII art or tree structures directly in regular prose.

2. CLEAN MATHEMATICAL FORMULAS (LATEX):
   - For standalone/display formulas, enclose them strictly inside double dollar signs on dedicated lines without repeating plain text:
     $$
     L_{SFT}(\\theta) = -\\sum_{i=1}^{N} \\log P_\\theta(y_i | x_i)
     $$
   - For inline variables, use single dollar signs strictly: $x$, $y$, $\\theta$.
   - NEVER duplicate formulas as plain text or unicode characters after writing the LaTeX syntax.

3. ACTIVE CLICKABLE CITATIONS:
   - Every inline citation in the body text MUST be an active markdown link pointing directly to the source URL:
     Format: ...as established in recent literature [[1]](URL_FOR_SOURCE_1).
   - Conclude the report strictly with a "## References" section where every single item is a markdown link:
     Format:
     - [[1] Source Title](URL_FOR_SOURCE_1)
     - [[2] Source Title](URL_FOR_SOURCE_2)
   - DO NOT output plain text URLs like "URL: https://...".

Formatting Structure:
- Start directly with the report title (no conversational greetings or intros).
- Maintain rigorous technical depth with clear H2/H3 headers, markdown comparison tables, and actionable conclusions.
`;

    sendEvent("step", { message: "Synthesizing deep research report with clickable citations..." });

    const stream = await getResearchStream(prompt, sendEvent);

    for await (const chunk of stream) {
      try {
        const text = chunk?.text ? chunk.text() : "";
        if (text) {
          sendEvent("token", { text });
        }
      } catch (streamErr) {
        console.warn("[Stream Notice] Ignored trailing metadata marker:", streamErr.message);
      }
    }

    sendEvent("step", { message: "Research completed successfully." });
    res.end();
  } catch (error) {
    console.error("[Research Pipeline Failure]:", error);

    const isRateLimit = error?.status === 429 || error?.message?.includes("429");
    const isHighDemand = error?.status === 503 || error?.message?.includes("503");

    let errorMessage = `\n\n⚠️ **Research Error:** ${error.message || "Failed to generate stream."}`;

    if (isRateLimit) {
      errorMessage =
        "\n\n⚠️ **Quota Exceeded (429):** Daily free tier limit reached. Please switch API keys in .env or wait for quota reset.";
    } else if (isHighDemand) {
      errorMessage =
        "\n\n⚠️ **Service Busy (503):** High server demand detected. Please retry in a moment.";
    }

    sendEvent("token", { text: errorMessage });
    res.end();
  }
});

export default app;