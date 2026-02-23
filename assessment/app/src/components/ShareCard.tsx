"use client";

import type { AssessmentResult } from "@/lib/types";
import RadarChart from "./RadarChart";

interface ShareCardProps {
  result: AssessmentResult;
  tools?: string[];
  teamSize?: string;
}

export default function ShareCard({ result, tools, teamSize }: ShareCardProps) {
  const handleDownload = async () => {
    // For now, use a simple canvas-based approach
    // In production, this would call the /api/card endpoint
    const cardEl = document.getElementById("share-card");
    if (!cardEl) return;

    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(cardEl, {
        backgroundColor: "#f8f8f7",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = `ai-native-${result.archetype.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Fallback: open print dialog
      window.print();
    }
  };

  const handleShare = async () => {
    const percentile = result.percentile !== undefined
      ? `Top ${100 - result.percentile}% of engineers\n`
      : "";

    const text = `🤖 I'm "${result.archetype.name}" — ${result.archetype.tagline}

${percentile}Score: ${result.overallScore}/100

Assess yourself: https://assessment.ainative.engineering

#AI #Engineering #DevTools`;

    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="space-y-4">
      {/* Card preview */}
      <div
        id="share-card"
        className="bg-gradient-to-br from-card to-accent/5 border-2 border-accent/20 rounded-2xl p-8 md:p-10 max-w-lg mx-auto shadow-xl"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-xs text-muted uppercase tracking-widest mb-3 font-semibold">
            AI-Native Engineering Maturity
          </div>

          {/* Big Score */}
          <div className="font-mono text-7xl font-bold text-accent mb-2">
            {result.overallScore}
          </div>

          {/* Percentile Badge */}
          {result.percentile !== undefined && (
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-accent text-white text-sm font-bold shadow-md">
              TOP {100 - result.percentile}% OF ENGINEERS
            </div>
          )}

          <h2 className="text-3xl font-bold mb-2">{result.archetype.name}</h2>
          <p className="text-accent text-base font-medium">
            &ldquo;{result.archetype.tagline}&rdquo;
          </p>
        </div>

        {/* Radar chart */}
        <div className="flex justify-center mb-6">
          <RadarChart scores={result.capabilityScores} size={260} />
        </div>

        {/* Tool badges */}
        {tools && tools.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {tools.map((tool) => (
              <span
                key={tool}
                className="px-3 py-1 text-sm rounded-full bg-accent/10 text-accent font-semibold border border-accent/30"
              >
                {tool}
              </span>
            ))}
          </div>
        )}

        {/* Team size */}
        {teamSize && (
          <div className="text-center text-sm text-muted font-medium">{teamSize}</div>
        )}

        {/* Footer */}
        <div className="text-center mt-6 pt-6 border-t border-accent/20">
          <div className="text-xs text-muted font-medium">
            🚀 fabriqa.ai | ainative.engineering/assessment
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 max-w-lg mx-auto">
        <button
          onClick={handleDownload}
          className="flex-1 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent/90 transition-colors cursor-pointer"
        >
          Download Card
        </button>
        <button
          onClick={handleShare}
          className="flex-1 py-3 rounded-lg border border-border text-foreground font-medium hover:bg-card transition-colors cursor-pointer"
        >
          Share
        </button>
      </div>
    </div>
  );
}
