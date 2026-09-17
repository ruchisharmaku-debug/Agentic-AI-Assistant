import React, { createContext, useContext, useState, useEffect } from "react";

export const ResearchContext = createContext();

export function ResearchProvider({ children }) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem("research_messages");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [steps, setSteps] = useState([]);
  const [sources, setSources] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("research_messages", JSON.stringify(messages));
    } catch (e) {
      console.warn("Could not save to localStorage", e);
    }
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    setSteps([]);
    setSources([]);
    localStorage.removeItem("research_messages");
  };

  return (
    <ResearchContext.Provider
      value={{
        messages,
        setMessages,
        steps,
        setSteps,
        sources,
        setSources,
        isSearching,
        setIsSearching,
        clearChat,
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
}

export function useResearchContext() {
  const context = useContext(ResearchContext);
  if (!context) {
    throw new Error("useResearchContext must be used within a ResearchProvider");
  }
  return context;
}