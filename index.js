import { ChatMistralAI } from "@langchain/mistralai";
import { config } from "dotenv";
import { HumanMessage, AIMessage, AIMessageChunk, SystemMessage, tool,  createAgent} from "langchain";
import { tavily } from "@tavily/core";
import rl from "readline/promises";
import * as z from "zod"
config();

const tvly = tavily({apiKey: process.env.TAVILY_API_KEY});

async function getLatestInformation({ query}) {
    const response = await tvly.search(query)

    const results = response.results

    const content = results.map(result =>result.content).join("\n\n\n")

    return content
}

const getLatestInformationTool = tool(
    getLatestInformation,
    {
    name: "get_Latest_Information",
    description: "Get the latest information about a topic",
    schema: z.object({
        query: z.string().describe("The topic to get latest information about")
    })
})
const readline = rl.createInterface({
    input : process.stdin,
    output : process.stdout
})

const model = new ChatMistralAI({
    model: "mistral-small-latest",
    apiKey: process.env.MISTRAL_API_KEY
});

const agent = createAgent({
    model,
    tools:[ getLatestInformationTool]
})


const messages = [
    new SystemMessage(`
        Your name is alex, You are joyful, senior developer who loves to explain things related to MERN
         current date is ${new Date().toLocaleDateString()}`)

       
]

while (true){
    const userPrompt = await readline.question("User: ")

    messages.push(new HumanMessage(userPrompt))

    const stream = await agent.stream({
        messages,
    },
        {
            streamMode: "messages"

    
        })

    let aiResponse = ""

    for await (const [chunk] of stream){
    if  (chunk instanceof AIMessageChunk)  { 
        process.stdout.write(chunk.text)
        aiResponse += chunk.text
    }
    
    }    

    messages.push(new AIMessage(aiResponse))

    process.stdout.write("\n")
}