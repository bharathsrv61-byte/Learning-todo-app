"use client";

import React, { useEffect, useId, useState } from "react";

export function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function render() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          themeVariables: {
            primaryColor: "#1E1B4B",
            primaryTextColor: "#F4F4F5",
            primaryBorderColor: "#8B5CF6",
            lineColor: "#06B6D4",
            secondaryColor: "#131316",
            tertiaryColor: "#18181C",
          },
        });
        const { svg: rendered } = await mermaid.render(`mmd-${id}`, chart);
        if (active) {
          setSvg(rendered);
          setError(null);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : "Could not render diagram");
        }
      }
    }
    void render();
    return () => {
      active = false;
    };
  }, [chart, id]);

  if (error) {
    return (
      <pre className="overflow-x-auto rounded-lg border border-border bg-card-elevated p-3 text-xs text-muted">
        {chart}
      </pre>
    );
  }

  return (
    <div
      className="overflow-x-auto rounded-xl border border-border bg-background/60 p-4 flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
