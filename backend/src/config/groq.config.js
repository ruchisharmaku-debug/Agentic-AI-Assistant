import dotenv from "dotenv";
dotenv.config();

if (!process.env.GROQ_API_KEY) {
  console.warn("[Config Warning] GROQ_API_KEY is not defined in environment variables.");
}

export const GROQ_API_KEY = process.env.GROQ_API_KEY;
export const GROQ_MODEL = "openai/gpt-oss-20b";
export const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";