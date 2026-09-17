import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const isSafeHref = (href) => /^https?:\/\//.test(href || "");

const markdownComponents = {
  a: ({ href, children, ...props }) => {
    const safeHref = isSafeHref(href) ? href : "#";
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center text-[#5FA69B] hover:opacity-80 underline underline-offset-4 decoration-[#5FA69B]/50 font-semibold transition-opacity mx-0.5"
        {...props}
      >
        {children}
      </a>
    );
  },
  h1: ({ children }) => (
    <h1 className="text-2xl md:text-3xl font-bold text-[#E7E5DD] mt-6 mb-4 pb-2 border-b border-[#232A34]">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl md:text-2xl font-bold text-[#E7E5DD] mt-6 mb-3 pb-1 border-b border-[#232A34]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg md:text-xl font-semibold text-[#C9A15A] mt-4 mb-2">
      {children}
    </h3>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-4 rounded-[4px] border border-[#232A34]">
      <table className="min-w-full divide-y divide-[#232A34] bg-[#0B0E13] text-left text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="bg-[#12161D] px-4 py-3 font-mono text-[11px] uppercase tracking-wide font-semibold text-[#8B92A0]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 border-t border-[#232A34] text-[#D8D6CD] text-sm">
      {children}
    </td>
  ),
  pre: ({ children }) => (
    <pre className="bg-[#0B0E13] border border-[#232A34] rounded-[4px] p-4 overflow-x-auto text-xs md:text-sm font-mono my-4 text-[#5FA69B] whitespace-pre">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || "");
    const isMultiline = String(children).includes("\n");
    const isInline = !match && !isMultiline;

    if (isInline) {
      return (
        <code
          className="bg-[#12161D] px-1.5 py-0.5 rounded-[3px] text-[#C9A15A] text-xs font-mono"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
};

export default function Message({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-4xl w-full rounded-[6px] p-6 ${
          isUser
            ? "bg-[#C9A15A] text-[#0B0E13] ml-auto w-fit max-w-lg font-mono text-sm"
            : "bg-[#12161D] border border-[#232A34] text-[#E7E5DD] shadow-xl"
        }`}
      >
        {isUser ? (
          <p className="font-mono text-sm font-medium">{message.text}</p>
        ) : (
          <div className="max-w-none text-[#D8D6CD] leading-relaxed text-sm md:text-base">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={markdownComponents}
            >
              {message.text}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}