# Agentic AI Assistant

An AI-powered conversational agent built with LangChain, Mistral AI, and Tavily Search — capable of answering questions with real-time web search grounding, exposed as a REST API.

## 🚀 Live Demo
[https://agentic-ai-assistant-8hnt.onrender.com](https://agentic-ai-assistant-8hnt.onrender.com)

> Note: Free-tier hosting may take up to 50 seconds to wake up on first request after inactivity.

## 🛠️ Tech Stack
- **AI Framework:** LangChain (`createAgent`)
- **LLM:** Mistral AI (`mistral-small-latest`)
- **Search Tool:** Tavily Search API (real-time web search grounding)
- **Backend:** Node.js, Express.js
- **Validation:** Zod

## ✨ Features
- Conversational AI agent with a custom persona ("Alex" — a joyful senior MERN developer)
- Real-time web search integration via a custom LangChain tool
- Streaming response generation from the LLM
- REST API endpoint for easy integration with any frontend
- Environment-based configuration for secure API key management

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/ask` | Send a message to the agent and get a response |

**Example request:**
```json
POST /ask
{
    "message": "What is Redux Toolkit?"
}
```

**Example response:**
```json
{
    "response": "Great question! Redux Toolkit (RTK) is the official..."
}
```

## ⚙️ Local Setup

```bash
git clone https://github.com/ruchisharmaku-debug/Agentic-AI-Assistant.git
cd Agentic-AI-Assistant
npm install
# Add your .env file with MISTRAL_API_KEY and TAVILY_API_KEY
npm start
```

## 🔒 Environment Variables
Create a `.env` file with:
```
MISTRAL_API_KEY=your_mistral_api_key
TAVILY_API_KEY=your_tavily_api_key
PORT=3000
```

## 📌 Learnings
Building this project involved integrating LangChain's agent framework with a real-time search tool, handling streaming LLM responses, and wrapping a CLI-based agent into a production-ready REST API for web deployment.

## 👩‍💻 Author
**Ruchi Sharma** — [GitHub](https://github.com/ruchisharmaku-debug)
