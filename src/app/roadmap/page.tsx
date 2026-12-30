"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { calculatePhaseProgress } from "@/lib/calculations";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Compass,
  FolderPlus,
  Search,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  ProgressBar,
  Select,
  Textarea,
} from "@/components/ui/primitives";

export default function RoadmapPage() {
  const { data, setTopicStatus, addCustomPhase, updateTopic } = useAppStore();
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
    "phase-1": true,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [phaseModalOpen, setPhaseModalOpen] = useState(false);
  const [newPhaseTitle, setNewPhaseTitle] = useState("");
  const [newPhaseDesc, setNewPhaseDesc] = useState("");

  const completedTopicIds = useMemo(() => {
    return new Set(
      (data?.topics ?? []).filter((t) => t.status === "Completed").map((t) => t.id)
    );
  }, [data]);

  if (!data) return null;

  const togglePhase = (id: string) =>
    setExpandedPhases((prev) => ({ ...prev, [id]: !prev[id] }));

  const phases = [...data.phases].sort((a, b) => a.orderIndex - b.orderIndex);
  const q = search.trim().toLowerCase();

  const handleCreatePhase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhaseTitle.trim()) return;
    addCustomPhase(newPhaseTitle, newPhaseDesc);
    setNewPhaseTitle("");
    setNewPhaseDesc("");
    setPhaseModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">12-Month AI Engineering Roadmap</h1>
          <p className="text-xs text-muted">
            Roadmap → Phase → Module → Topic → 10 Subtasks → Practical Exercise → Assessment ({data.topics.length} topics)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const all: Record<string, boolean> = {};
              phases.forEach((p) => (all[p.id] = true));
              setExpandedPhases(all);
            }}
          >
            Expand All
          </Button>
          <Button size="sm" variant="outline" onClick={() => setExpandedPhases({})}>
            Collapse All
          </Button>
          <Button size="sm" variant="primary" onClick={() => setPhaseModalOpen(true)}>
            <FolderPlus className="h-3.5 w-3.5" /> Add Phase
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any topic, tag, or module across all 12 months..."
            className="pl-9"
          />
        </div>
        <Select
          aria-label="Filter roadmap by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Needs Revision">Needs Revision</option>
          <option value="Paused">Paused</option>
          <option value="Skipped">Skipped</option>
        </Select>
      </div>

      {/* Phases Accordion */}
      <div className="space-y-3">
        {phases.map((phase) => {
          const pp = calculatePhaseProgress(phase.id, data.topics);
          const phaseModules = data.modules
            .filter((m) => m.phaseId === phase.id)
            .sort((a, b) => a.orderIndex - b.orderIndex);
          const isOpen = Boolean(expandedPhases[phase.id]) || Boolean(q);
          const phaseProject = data.projects.find((p) => p.phaseId === phase.id);

          return (
            <Card key={phase.id} className="overflow-hidden">
              <button
                type="button"
                onClick={() => togglePhase(phase.id)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-card-elevated/40 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 text-muted">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{phase.title}</span>
                      <Badge variant="purple">
                        {pp.completed}/{pp.active} topics
                      </Badge>
                      {phase.isCustom && <Badge variant="cyan">Custom Phase</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-muted line-clamp-1">{phase.description}</p>
                  </div>
                </div>
                <div className="hidden sm:flex w-36 shrink-0 flex-col items-end gap-1">
                  <span className="text-xs font-semibold text-foreground">{pp.percent}%</span>
                  <ProgressBar value={pp.percent} />
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-border bg-background/40 p-4 space-y-4">
                  {phaseModules.map((mod) => {
                    const modTopics = data.topics
                      .filter((t) => t.moduleId === mod.id)
                      .filter((t) => {
                        if (statusFilter !== "all" && t.status !== statusFilter) return false;
                        if (!q) return true;
                        return (
                          t.title.toLowerCase().includes(q) ||
                          t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
                          t.description.toLowerCase().includes(q)
                        );
                      })
                      .sort((a, b) => a.orderIndex - b.orderIndex);

                    if (modTopics.length === 0) return null;

                    return (
                      <div key={mod.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                            {mod.title} ({modTopics.length})
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          {modTopics.map((topic) => {
                            const done = topic.status === "Completed";
                            const unmetPrereqs = topic.prerequisites.filter(
                              (pid) => !completedTopicIds.has(pid)
                            );
                            const subtasksDone = topic.subtasks.filter((s) => s.completed).length;

                            return (
                              <div
                                key={topic.id}
                                className="flex items-start justify-between gap-2.5 rounded-xl border border-border bg-card p-3 hover:border-[#8B5CF6]/40 transition-colors"
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTopicStatus(topic.id, done ? "Not Started" : "Completed")
                                    }
                                    aria-label={`Mark ${topic.title} as ${done ? "incomplete" : "completed"}`}
                                    className="mt-0.5 shrink-0 text-muted hover:text-[#22C55E]"
                                  >
                                    {done ? (
                                      <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                                    ) : (
                                      <Circle className="h-4 w-4" />
                                    )}
                                  </button>

                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <Link
                                        href={`/topics/${topic.id}`}
                                        className={`text-sm font-medium hover:text-[#8B5CF6] ${
                                          done ? "line-through text-muted" : "text-foreground"
                                        }`}
                                      >
                                        {topic.title}
                                      </Link>
                                      {topic.isExploratory && (
                                        <Badge variant="warning">
                                          <Compass className="h-3 w-3" /> Exploratory
                                        </Badge>
                                      )}
                                      {unmetPrereqs.length > 0 && !done && (
                                        <span
                                          title={`Prerequisites pending: ${unmetPrereqs.length}`}
                                          className="text-[#F59E0B]"
                                        >
                                          <AlertTriangle className="h-3.5 w-3.5" />
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                                      <span>{topic.difficulty}</span>
                                      <span>·</span>
                                      <span>{topic.estimatedMinutes}m</span>
                                      <span>·</span>
                                      <span>
                                        Subtasks {subtasksDone}/{topic.subtasks.length}
                                      </span>
                                      {topic.status !== "Not Started" && (
                                        <>
                                          <span>·</span>
                                          <span className="text-[#A78BFA]">{topic.status}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  aria-label={`Bookmark ${topic.title}`}
                                  onClick={() =>
                                    updateTopic(topic.id, { bookmarked: !topic.bookmarked })
                                  }
                                  className={`shrink-0 rounded p-1 ${
                                    topic.bookmarked
                                      ? "text-[#F59E0B]"
                                      : "text-muted hover:text-foreground"
                                  }`}
                                >
                                  <Bookmark className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {phaseProject && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/5 p-3">
                      <div className="text-xs">
                        <span className="font-semibold text-[#06B6D4]">Phase Project: </span>
                        <span className="font-medium text-foreground">{phaseProject.title}</span>
                      </div>
                      <Link href={`/projects?selected=${phaseProject.id}`}>
                        <Button size="sm" variant="outline">
                          Open Project
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Modal
        open={phaseModalOpen}
        onClose={() => setPhaseModalOpen(false)}
        title="Add Additional Learning Phase"
        description="Extend your roadmap beyond the 12-month plan for specialized deep dives."
      >
        <form onSubmit={handleCreatePhase} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted">Phase Title</label>
            <Input
              required
              value={newPhaseTitle}
              onChange={(e) => setNewPhaseTitle(e.target.value)}
              placeholder="e.g., Month 13 — Custom CUDA Kernels & Robotics"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted">Description</label>
            <Textarea
              value={newPhaseDesc}
              onChange={(e) => setNewPhaseDesc(e.target.value)}
              placeholder="Describe the goals and focus of this specialization phase..."
              className="mt-1"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setPhaseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Phase
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
