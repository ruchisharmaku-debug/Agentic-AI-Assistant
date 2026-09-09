import express from "express";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { config } from "dotenv";
import { HumanMessage, AIMessage, SystemMessage, tool, createAgent } from "langchain";
import { tavily } from "@tavily/core";
import * as z from "zod";

config();

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

async function getLatestInformation({ query }) {
    try {
        const response = await tvly.search(query, { max_results: 4 });
        const results = response.results;
        return results.map(result => result.content).join("\n\n\n");
    } catch (error) {
        console.error("Search error:", error.message);
        return "Sorry, couldn't fetch the latest information right now.";
    }
}

const getLatestInformationTool = tool(getLatestInformation, {
    name: "get_Latest_Information",
    description: "Get the latest information about a topic",
    schema: z.object({
        query: z.string().describe("The topic to get latest information about")
    })
});

const model = new ChatGoogleGenerativeAI({
    model: "gemini-flash-latest",
    apiKey: process.env.GEMINI_API_KEY,
    maxOutputTokens: 800
});

const agent = createAgent({
    model,
    tools: [getLatestInformationTool]
});

const app = express();
app.use(express.json());

// Simple health check
app.get("/", (req, res) => {
    res.send("Agentic AI Assistant is running 🚀");
});

app.post("/ask", async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ error: "message is required" });
        }

        const messages = [
            new SystemMessage(
                `You are an AI research assistant. You provide accurate, up-to-date answers 
                by searching the web when needed. Be clear and concise.
                Current date is ${new Date().toLocaleDateString()}`
            ),
            ...(history || []).map(h =>
                h.role === "user" ? new HumanMessage(h.content) : new AIMessage(h.content)
            ),
            new HumanMessage(message)
        ];

        const result = await agent.invoke({ messages });
        const lastMessage = result.messages[result.messages.length - 1];

        res.json({ response: lastMessage.text });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));