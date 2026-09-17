import React from "react";

export default function SourceCard({ source, index }) {
  let domain = "";
  try {
    domain = new URL(source.url).hostname.replace("www.", "");
  } catch {
    domain = source.title || "Source";
  }

  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="source-card"
    >
      <span>{domain}</span>
      <span style={{ opacity: 0.6 }}>[{index + 1}]</span>
    </a>
  );
}