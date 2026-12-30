"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useAppStore } from "@/store/useAppStore";
import { calculateDomainProficiency } from "@/lib/calculations";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, ProgressBar } from "@/components/ui/primitives";
import { ArrowRight } from "lucide-react";

interface SkillNodeDef {
  id: string;
  label: string;
  phaseId: string;
  moduleFilter?: string;
  x: number;
  y: number;
  prereqs: string[];
}

const SKILL_TREE_DEFS: SkillNodeDef[] = [
  { id: "node-python", label: "Python", phaseId: "phase-1", moduleFilter: "mod-m1-python", x: 50, y: 180, prereqs: [] },
  { id: "node-math", label: "Mathematics", phaseId: "phase-1", moduleFilter: "mod-m1-math", x: 240, y: 180, prereqs: ["node-python"] },
  { id: "node-ml", label: "Machine Learning", phaseId: "phase-2", x: 430, y: 180, prereqs: ["node-math"] },
  { id: "node-dl", label: "Deep Learning", phaseId: "phase-3", x: 620, y: 180, prereqs: ["node-ml"] },
  { id: "node-transformers", label: "Transformers", phaseId: "phase-4", x: 810, y: 180, prereqs: ["node-dl"] },
  { id: "node-genai", label: "Generative AI", phaseId: "phase-5", x: 1000, y: 180, prereqs: ["node-transformers"] },
  { id: "node-rag", label: "RAG", phaseId: "phase-6", x: 1190, y: 100, prereqs: ["node-genai"] },
  { id: "node-agents", label: "Agentic AI", phaseId: "phase-7", x: 1380, y: 100, prereqs: ["node-rag", "node-genai"] },
  { id: "node-mcp", label: "MCP", phaseId: "phase-8", moduleFilter: "mod-m8-mcp", x: 1570, y: 100, prereqs: ["node-agents"] },
  { id: "node-multiagent", label: "Multi-Agent Systems", phaseId: "phase-8", moduleFilter: "mod-m8-multiagent", x: 1760, y: 100, prereqs: ["node-mcp", "node-agents"] },
  { id: "node-multimodal", label: "Multimodal AI", phaseId: "phase-9", x: 1190, y: 270, prereqs: ["node-dl", "node-transformers"] },
  { id: "node-finetuning", label: "Fine-Tuning", phaseId: "phase-10", x: 1380, y: 270, prereqs: ["node-transformers", "node-dl"] },
  { id: "node-mlops", label: "MLOps & LLMOps", phaseId: "phase-11", x: 1570, y: 270, prereqs: ["node-genai", "node-rag"] },
  { id: "node-sysdesign", label: "AI System Design", phaseId: "phase-12", x: 1960, y: 180, prereqs: ["node-multiagent", "node-multimodal", "node-finetuning", "node-mlops"] },
];

type NodeStateColor = "grey" | "blue" | "green" | "orange" | "purple";

const STATE_STYLES: Record<NodeStateColor, { bg: string; border: string; label: string }> = {
  grey: { bg: "#18181C", border: "#3F3F46", label: "Not started" },
  blue: { bg: "#0C2D48", border: "#06B6D4", label: "In progress" },
  green: { bg: "#0B2E1E", border: "#22C55E", label: "Completed" },
  orange: { bg: "#33200B", border: "#F59E0B", label: "Revision required" },
  purple: { bg: "#241645", border: "#8B5CF6", label: "Advanced proficiency" },
};

export default function SkillTreePage() {
  const data = useAppStore((s) => s.data);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("node-python");

  const { nodes, edges, nodeMetrics } = useMemo(() => {
    if (!data) return { nodes: [] as Node[], edges: [] as Edge[], nodeMetrics: new Map() };

    const metricsMap = new Map<
      string,
      {
        stateColor: NodeStateColor;
        percent: number;
        topics: typeof data.topics;
        proficiency: { score: number | null; label: string };
      }
    >();

    const rfNodes: Node[] = SKILL_TREE_DEFS.map((def) => {
      const nodeTopics = data.topics.filter((t) =>
        def.moduleFilter
          ? t.moduleId === def.moduleFilter
          : t.phaseId === def.phaseId
      );
      const active = nodeTopics.filter((t) => t.status !== "Skipped");
      const done = active.filter((t) => t.status === "Completed").length;
      const inProg = active.filter((t) => t.status === "In Progress").length;
      const needsRev = active.filter((t) => t.status === "Needs Revision").length;
      const percent = active.length > 0 ? Math.round((done / active.length) * 100) : 0;
      const prof = calculateDomainProficiency(def.phaseId, data.topics, data.projects);

      let stateColor: NodeStateColor = "grey";
      if (needsRev > 0) stateColor = "orange";
      else if (percent === 100 && (prof.score ?? 0) >= 85) stateColor = "purple";
      else if (percent === 100 && active.length > 0) stateColor = "green";
      else if (done > 0 || inProg > 0) stateColor = "blue";

      metricsMap.set(def.id, { stateColor, percent, topics: nodeTopics, proficiency: prof });
      const style = STATE_STYLES[stateColor];

      return {
        id: def.id,
        position: { x: def.x, y: def.y },
        data: {
          label: (
            <div className="text-center px-1">
              <div className="text-xs font-semibold text-white">{def.label}</div>
              <div className="text-[10px] text-zinc-300 mt-0.5">
                {done}/{active.length} ({percent}%)
              </div>
            </div>
          ),
        },
        style: {
          background: style.bg,
          border: `2px solid ${style.border}`,
          borderRadius: 12,
          padding: 8,
          width: 150,
          color: "#F4F4F5",
        },
      };
    });

    const rfEdges: Edge[] = [];
    for (const def of SKILL_TREE_DEFS) {
      for (const pre of def.prereqs) {
        rfEdges.push({
          id: `${pre}->${def.id}`,
          source: pre,
          target: def.id,
          animated: true,
          style: { stroke: "#8B5CF6", strokeWidth: 1.5 },
        });
      }
    }

    return { nodes: rfNodes, edges: rfEdges, nodeMetrics: metricsMap };
  }, [data]);

  if (!data) return null;

  const selectedDef = SKILL_TREE_DEFS.find((d) => d.id === selectedNodeId) ?? SKILL_TREE_DEFS[0];
  const selectedInfo = nodeMetrics.get(selectedDef.id);
  const relatedProject = data.projects.find((p) => p.phaseId === selectedDef.phaseId);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Interactive AI Skill Tree</h1>
          <p className="text-xs text-muted">
            Click any skill node to inspect topics, prerequisites, assessments & projects · Zoom & pan supported
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px]">
          {Object.entries(STATE_STYLES).map(([k, st]) => (
            <span
              key={k}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: st.border }}
              />
              {st.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 h-[540px] overflow-hidden">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          >
            <Background color="#27272A" gap={20} />
            <Controls />
            <MiniMap
              nodeColor={(n) => {
                const info = nodeMetrics.get(n.id);
                return info ? STATE_STYLES[info.stateColor as NodeStateColor].border : "#3F3F46";
              }}
              style={{ backgroundColor: "#131316" }}
            />
          </ReactFlow>
        </Card>

        <Card className="h-[540px] flex flex-col">
          <CardHeader>
            <CardTitle>{selectedDef.label}</CardTitle>
            <Badge variant="purple">
              {selectedInfo ? STATE_STYLES[selectedInfo.stateColor as NodeStateColor].label : ""}
            </Badge>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted">Completion</span>
                <span className="font-semibold">{selectedInfo?.percent ?? 0}%</span>
              </div>
              <ProgressBar value={selectedInfo?.percent ?? 0} />
              <div className="flex justify-between pt-1">
                <span className="text-muted">Proficiency</span>
                <span className="font-semibold text-[#06B6D4]">
                  {selectedInfo?.proficiency.label ?? "Insufficient data"}
                </span>
              </div>
            </div>

            {selectedDef.prereqs.length > 0 && (
              <div>
                <div className="font-semibold text-muted mb-1">Prerequisites</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDef.prereqs.map((pid) => {
                    const pDef = SKILL_TREE_DEFS.find((d) => d.id === pid);
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setSelectedNodeId(pid)}
                        className="rounded border border-border px-2 py-0.5 hover:border-[#8B5CF6]"
                      >
                        {pDef?.label ?? pid}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {relatedProject && (
              <div className="rounded-lg border border-[#06B6D4]/30 bg-[#06B6D4]/10 p-2.5 space-y-1">
                <div className="font-semibold text-[#06B6D4]">Capstone Project</div>
                <div>{relatedProject.title}</div>
                <Link
                  href={`/projects?selected=${relatedProject.id}`}
                  className="inline-flex items-center gap-1 text-[#A78BFA] hover:underline"
                >
                  Open Project <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="font-semibold text-muted">
                Topics ({selectedInfo?.topics.length ?? 0})
              </div>
              {selectedInfo?.topics.map((t: { id: string; title: string; status: string }) => (
                <Link
                  key={t.id}
                  href={`/topics/${t.id}`}
                  className="flex items-center justify-between rounded-lg border border-border px-2.5 py-1.5 hover:bg-card-elevated"
                >
                  <span className="truncate">{t.title}</span>
                  <span className="shrink-0 text-[10px] text-muted">{t.status}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
