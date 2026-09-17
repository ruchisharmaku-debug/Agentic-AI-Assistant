import { getGeminiStream } from "./agent.service.js";
import { getGroqStream } from "./groq.service.js";

export async function getResearchStream(prompt, sendEvent) {
  try {
    return await getGeminiStream(prompt);
  } catch (err) {
    const isRateLimit = err?.status === 429 || err?.message?.includes("429");
    const isHighDemand = err?.status === 503 || err?.message?.includes("503");
   
    if (isRateLimit || isHighDemand || isAuthError) {
      console.warn("[Cascade] Gemini unavailable, falling back to Groq...");
      sendEvent?.("step", { message: "Primary model busy — switching to backup model..." });
      return await getGroqStream(prompt);
    }

    throw err;
  }
}