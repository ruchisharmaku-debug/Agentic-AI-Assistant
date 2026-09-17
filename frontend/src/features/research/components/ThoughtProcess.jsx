import React from "react";

export default function ThoughtProcess({ steps }) {
  if (!steps || steps.length === 0) return null;
  const currentStep = steps[steps.length - 1];

  return (
    <div className="thought-box">
      <span>●</span>
      <span>{currentStep}</span>
    </div>
  );
}