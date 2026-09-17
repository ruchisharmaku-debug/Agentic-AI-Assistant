import { useState, useCallback } from "react";

export function useResearch() {
  const [messages, setMessages] = useState([]);
  const [steps, setSteps] = useState([]);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const startResearch = useCallback(async (query) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSteps([]);
    setSources([]);

    setMessages((prev) => [
      ...prev,
      { role: "user", text: query },
      { role: "assistant", text: "" },
    ]);

    try {
      const response = await fetch("http://localhost:3000/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop();

        for (const block of lines) {
          const blockLines = block.split("\n");
          let eventType = "";
          let dataStr = "";

          for (const line of blockLines) {
            if (line.startsWith("event: ")) {
              eventType = line.replace("event: ", "").trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.replace("data: ", "").trim();
            }
          }

          if (!dataStr) continue;

          try {
            const parsed = JSON.parse(dataStr);

            if (eventType === "step") {
              setSteps((prev) => [...prev, parsed.message]);
            } else if (eventType === "sources") {
              setSources(parsed.sources || []);
            } else if (eventType === "token") {
              setMessages((prev) => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].role === "assistant") {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    text: updated[lastIdx].text + parsed.text,
                  };
                }
                return updated;
              });
            }
          } catch (jsonErr) {
            console.warn("[Client Stream Parse Error]:", jsonErr);
          }
        }
      }
    } catch (err) {
      console.error("[Research Fetch Failure]:", err);
      setError("Research request failed. Please ensure the backend is running.");
      setMessages((prev) => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (lastIdx >= 0 && updated[lastIdx].role === "assistant") {
          updated[lastIdx] = {
            ...updated[lastIdx],
            text: updated[lastIdx].text + `\n\n⚠️ **Error:** ${err.message}`,
          };
        }
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    setSteps([]);
    setSources([]);
    setError(null);
  }, []);

  return { messages, steps, sources, loading, error, startResearch, clearChat };
}