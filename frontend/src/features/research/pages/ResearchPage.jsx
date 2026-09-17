import React, { useState, useRef, useEffect } from "react";
import { useResearch } from "../hooks/useResearch";
import Message from "../components/Message";

const EXAMPLE_QUERIES = [
  {
    title: "Compare RAG vs Fine-tuning",
    desc: "Production decision matrix for enterprise LLMs",
    tag: "architecture",
  },
  {
    title: "In-demand GenAI Skills in 2026",
    desc: "Core competencies, frameworks, and market shift",
    tag: "industry",
  },
  {
    title: "Multi-Agent Orchestration",
    desc: "Consensus, communication patterns & state loops",
    tag: "agents",
  },
  {
    title: "AI Safety & Dynamic Guardrails",
    desc: "Runtime monitoring vs static rule engines",
    tag: "safety",
  },
];

export default function ResearchPage() {
  const [input, setInput] = useState("");
  const { messages, steps, sources, loading, error, startResearch, clearChat } = useResearch();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, steps]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const q = input;
    setInput("");
    startResearch(q);
  };

  const handleQuickPick = (queryText) => {
    if (loading) return;
    setInput("");
    startResearch(queryText);
  };

  const isIdle = messages.length === 0 && !loading;

  return (
    <div className="fixed inset-0 flex flex-col bg-[#0B0E13] text-[#E7E5DD] font-serif overflow-hidden selection:bg-[#C9A15A]/20">
      <header className="shrink-0 h-16 flex items-center justify-between px-6 border-b border-[#232A34] bg-[#0B0E13]/90 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[3px] border border-[#C9A15A] flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="#C9A15A" strokeWidth="2">
              <circle cx="10" cy="10" r="6.5" />
              <path d="M19 19l-4.8-4.8" strokeLinecap="round" />
              <circle cx="10" cy="10" r="1.6" fill="#C9A15A" stroke="none" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-[#E7E5DD] tracking-tight">Agentic Deep Researcher</h1>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] text-[10px] font-mono uppercase tracking-wide bg-[#5FA69B]/10 text-[#5FA69B] border border-[#5FA69B]/25">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5FA69B] animate-pulse" />
                live
              </span>
            </div>
            <p className="text-[11px] font-mono text-[#8B92A0] tracking-wide">gemini &middot; tavily grounding</p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wide rounded-[3px] text-[#8B92A0] hover:text-[#E7E5DD] bg-transparent hover:bg-[#12161D] border border-[#232A34] hover:border-[#8B92A0] transition-colors active:scale-95 cursor-pointer"
        >
          reset ↺
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-4 flex flex-col z-10">
        {sources.length > 0 && (
          <div className="w-full max-w-3xl mx-auto rounded-[4px] bg-[#12161D] border border-[#232A34] p-4 mb-4 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10.5px] font-mono uppercase tracking-[0.1em] text-[#8B92A0]">
                verified sources ({sources.length})
              </span>
              <span className="text-[10px] font-mono text-[#8B92A0]">tavily</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {sources.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] bg-[#5FA69B]/[0.06] border border-[#5FA69B]/35 text-[#5FA69B] hover:border-[#5FA69B] hover:bg-[#5FA69B]/[0.12] text-[11.5px] font-mono transition-colors"
                >
                  <span className="text-[#8B92A0]">[{idx + 1}]</span>
                  <span className="truncate max-w-[180px]">{s.title || s.url}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {loading && steps.length > 0 && (
          <div className="w-full max-w-3xl mx-auto rounded-[4px] bg-[#12161D] border border-[#232A34] p-4 mb-4 shrink-0">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A15A] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#C9A15A]" />
              </span>
              <span className="text-[10.5px] font-mono uppercase tracking-[0.1em] text-[#C9A15A]">
                agent execution
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono text-[#8B92A0]">
              {steps.map((st, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[#C9A15A]/60">›</span>
                  <span className={i === steps.length - 1 ? "text-[#E7E5DD]" : "text-[#8B92A0]"}>
                    {st}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {isIdle && (
          <div className="flex-1 w-full max-w-2xl mx-auto flex flex-col justify-center py-2">
            <div className="text-[11px] font-mono text-[#C9A15A] tracking-[0.08em] mb-3">// ready</div>
            <h2 className="text-2xl md:text-[28px] font-semibold text-[#E7E5DD] leading-snug mb-3">
              Ask a technical question. The agent researches, reflects, and writes the report.
            </h2>
            <p className="font-mono text-[12.5px] text-[#8B92A0] leading-relaxed mb-8 max-w-lg">
              it searches live sources → checks what's missing → runs follow-up queries → synthesizes a structured answer with citations.
            </p>

            <div className="border-t border-[#232A34]">
              {EXAMPLE_QUERIES.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickPick(item.title)}
                  className="group w-full flex items-baseline gap-3 py-4 border-b border-[#232A34] hover:pl-2 hover:border-[#C9A15A]/40 transition-all text-left cursor-pointer"
                >
                  <span className="font-mono text-[#C9A15A] text-sm shrink-0">›</span>
                  <span className="flex-1">
                    <span className="block text-[15px] text-[#E7E5DD]">{item.title}</span>
                    <span className="block text-[12px] font-mono text-[#8B92A0] mt-0.5">{item.desc}</span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wide text-[#8B92A0] shrink-0">
                    {item.tag}
                  </span>
                  <span className="font-mono text-xs text-[#8B92A0] opacity-0 group-hover:opacity-100 group-hover:text-[#C9A15A] transition-opacity shrink-0">
                    run →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="w-full max-w-3xl mx-auto space-y-4">
          {messages.map((msg, index) => (
            <Message key={index} message={msg} />
          ))}
        </div>

        {error && (
          <div className="w-full max-w-3xl mx-auto p-4 rounded-[4px] bg-[#8B5A5A]/10 border border-[#8B5A5A]/40 text-[#D8A5A5] text-sm font-mono flex items-center gap-3 shrink-0">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      <footer className="shrink-0 p-4 md:p-5 bg-[#0B0E13] border-t border-[#232A34] z-20">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 rounded-[4px] bg-[#12161D] border border-[#232A34] focus-within:border-[#C9A15A] transition-colors px-4 py-1">
            <span className="font-mono text-[#8B92A0] text-sm">›</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ask a research question..."
              disabled={loading}
              className="flex-1 bg-transparent py-3 font-mono text-[13.5px] text-[#E7E5DD] placeholder-[#8B92A0] focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[3px] text-[11px] font-mono font-semibold uppercase tracking-wide text-[#0B0E13] bg-[#C9A15A] hover:opacity-90 disabled:bg-[#232A34] disabled:text-[#8B92A0] transition-opacity active:scale-95 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>running</span>
                </>
              ) : (
                <>
                  <span>run</span>
                  <span className="hidden sm:inline-block text-[9px] opacity-60">↵</span>
                </>
              )}
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
}