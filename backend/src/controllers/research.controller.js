import { runResearchAgent } from "../services/agent.service.js";

export async function handleResearchStream(req, res, next) {
  const { query } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendEvent = (type, data) => {
    res.write(`event: ${type}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    await runResearchAgent(query, sendEvent);
  } catch (error) {
    console.error("[Controller Stream Error]:", error.message);
    sendEvent("token", {
      text: "\n\n*Service is currently under high traffic or encountered an error. Please retry in a moment.*",
    });
  } finally {
    res.end();
  }
}