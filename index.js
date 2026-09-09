import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { config } from "dotenv";
import { HumanMessage, AIMessage, SystemMessage, tool, createAgent } from "langchain";
import { tavily } from "@tavily/core";
import rl from "readline/promises";
import * as z from "zod";
config();

// Prevent full crash on any unexpected async errors
process.on("unhandledRejection", (reason) => {
  console.error("\n[Unhandled Error]:", reason?.message || reason);
  console.log("Continuing...\n");
});

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

async function getLatestInformation({ query }) {
  try {
    const response = await tvly.search(query);
    const results = response.results;
    const content = results.map(result => result.content).join("\n\n\n");
    return content;
  } catch (error) {
    console.error("Search error:", error.message);
    return "Sorry, I couldn't fetch the latest information right now. Please try again.";
  }
}

const getLatestInformationTool = tool(
  getLatestInformation,
  {
    name: "get_Latest_Information",
    description: "Get the latest information about a topic",
    schema: z.object({
      query: z.string().describe("The topic to get latest information about")
    })
  }
);

const readline = rl.createInterface({
  input: process.stdin,
  output: process.stdout
});

const model = new ChatGoogleGenerativeAI({
  model: "gemini-flash-latest",
  apiKey: process.env.GEMINI_API_KEY,
  maxOutputTokens: 1024   // response ko limit karke lambe stream-break ka risk kam karo
});

const agent = createAgent({
  model,
  tools: [getLatestInformationTool]
});

const messages = [
  new SystemMessage(
    `You are an AI research assistant. You provide accurate, up-to-date answers 
    by searching the web when needed. Be clear, concise, and cite information 
    from your search results when relevant. Keep answers reasonably short and 
    focused unless the user asks for more detail.
    Current date is ${new Date().toLocaleDateString()}`
  )
];

while (true) {
  const userPrompt = await readline.question("User: ");

  if (userPrompt.toLowerCase() === "exit" || userPrompt.toLowerCase() === "quit") {
    console.log("Goodbye!");
    readline.close();
    process.exit(0);
  }

  messages.push(new HumanMessage(userPrompt));

  try {
    const result = await agent.invoke({ messages });
    const lastMessage = result.messages[result.messages.length - 1];

    console.log(lastMessage.text);
    messages.push(new AIMessage(lastMessage.text));

  } catch (error) {
    console.error("\nSomething went wrong:", error.message);
    console.log("Please try your question again.\n");
  }
}