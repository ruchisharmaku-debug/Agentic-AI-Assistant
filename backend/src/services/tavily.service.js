export async function searchTavily(query) {
  try {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      console.warn("[Tavily] TAVILY_API_KEY is not defined in environment.");
      return [];
    }

    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: "basic",
        max_results: 3,
      }),
    });

    const data = await response.json();
    return (data.results || []).map((r) => ({
      title: r.title || "Web Reference",
      url: r.url,
      content: r.content || "",
    }));
  } catch (error) {
    console.error("[Tavily Service Error]:", error.message);
    return [];
  }
}