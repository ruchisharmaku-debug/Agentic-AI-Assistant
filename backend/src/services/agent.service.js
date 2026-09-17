import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

// Official recommended model
const MODEL_NAME = "gemini-3.6-flash";

export async function getGeminiStream(prompt, systemInstruction = "") {
  let lastError = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`[Gemini] Requesting ${MODEL_NAME} (Attempt ${attempt})...`);
      const model = genAI.getGenerativeModel({
        model: MODEL_NAME,
        systemInstruction: systemInstruction || undefined,
      });

      const result = await model.generateContentStream(prompt);
      return result.stream;
    } catch (err) {
      lastError = err;
      const is503 = err?.status === 503 || err?.message?.includes("503");
      const is429 = err?.status === 429 || err?.message?.includes("429");

      if ((is503 || is429) && attempt < 3) {
        console.warn(`[Gemini] Transient error (${err.status || "busy"}). Retrying in 2s...`);
        await new Promise((res) => setTimeout(res, 2000));
      } else {
        break;
      }
    }
  }

  throw lastError;
}