import express from "express";
import { ChatMistralAI } from "@langchain/mistralai";
import { config } from "dotenv";
import { HumanMessage, AIMessage, AIMessageChunk, SystemMessage, tool, createAgent } from "langchain";
import { tavily } from "@tavily/core";
import * as z from "zod";

config();

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

async function getLatestInformation({ query }) {
    const response = await tvly.search(query);
    const results = response.results;
    return results.map(result => result.content).join("\n\n\n");
}

const getLatestInformationTool = tool(getLatestInformation, {
    name: "get_Latest_Information",
    description: "Get the latest information about a topic",
    schema: z.object({
        query: z.string().describe("The topic to get latest information about")
    })
});

const model = new ChatMistralAI({
    model: "mistral-small-latest",
    apiKey: process.env.MISTRAL_API_KEY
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
                `Your name is Alex, You are joyful, senior developer who loves to explain things related to MERN. current date is ${new Date().toLocaleDateString()}`
            ),
            ...(history || []).map(h =>
                h.role === "user" ? new HumanMessage(h.content) : new AIMessage(h.content)
            ),
            new HumanMessage(message)
        ];

        const stream = await agent.stream({ messages }, { streamMode: "messages" });

        let aiResponse = "";
        for await (const [chunk] of stream) {
            if (chunk instanceof AIMessageChunk) {
                aiResponse += chunk.text;
            }
        }

        res.json({ response: aiResponse });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));