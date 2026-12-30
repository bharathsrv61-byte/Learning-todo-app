"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import type { Project, ProjectStatus } from "@/types";
import { calculateProjectProgress } from "@/lib/calculations";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Eye,
  FolderKanban,
  GitBranch,
  Globe,
  LayoutGrid,
  List,
  Plus,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  ProgressBar,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { generateId } from "@/lib/utils";

const PROJECT_STATUSES: ProjectStatus[] = [
  "Idea",
  "Research",
  "Planning",
  "Development",
  "Testing",
  "Deployment",
  "Completed",
];

function ProjectsContent() {
  const searchParams = useSearchParams();
  const initialSelected = searchParams.get("selected");
  const { data, updateProject, setProjectStatus, toggleProjectMilestone } = useAppStore();

  const [tab, setTab] = useState<"kanban" | "list" | "portfolio">("kanban");
  const [activeProjectId, setActiveProjectId] = useState<string | null>(initialSelected);
  const [newMilestone, setNewMilestone] = useState("");
  const [dragProjectId, setDragProjectId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelected) setActiveProjectId(initialSelected);
  }, [initialSelected]);

  if (!data) return null;

  const activeProject: Project | null =
    data.projects.find((p) => p.id === activeProjectId) ?? null;

  const portfolioProjects = data.projects.filter((p) => p.showInPortfolio);

  const handleScreenshotUpload = (proj: Project, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProject(proj.id, {
        screenshots: [
          ...proj.screenshots,
          {
            id: generateId("img"),
            name: file.name,
            type: file.type,
            dataUrl: String(reader.result ?? ""),
            createdAt: new Date().toISOString(),
          },
        ],
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">AI Project Management</h1>
          <p className="text-xs text-muted">
            12 real-world AI engineering projects · Workflow: Idea → Research → Planning → Development → Testing → Deployment → Completed
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
          <Button
            size="sm"
            variant={tab === "kanban" ? "primary" : "ghost"}
            onClick={() => setTab("kanban")}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Kanban
          </Button>
          <Button
            size="sm"
            variant={tab === "list" ? "primary" : "ghost"}
            onClick={() => setTab("list")}
          >
            <List className="h-3.5 w-3.5" /> All 12 Projects
          </Button>
          <Button
            size="sm"
            variant={tab === "portfolio" ? "primary" : "ghost"}
            onClick={() => setTab("portfolio")}
          >
            <Eye className="h-3.5 w-3.5" /> Portfolio Preview ({portfolioProjects.length})
          </Button>
        </div>
      </div>

      {/* KANBAN VIEW */}
      {tab === "kanban" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4 xl:grid-cols-7 overflow-x-auto">
          {PROJECT_STATUSES.map((st) => {
            const cols = data.projects.filter((p) => p.status === st);
            return (
              <div
                key={st}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragProjectId) {
                    setProjectStatus(dragProjectId, st);
                    setDragProjectId(null);
                  }
                }}
                className="flex flex-col rounded-xl border border-border bg-card/60 p-2.5 min-h-[340px]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">{st}</span>
                  <Badge variant="muted">{cols.length}</Badge>
                </div>
                <div className="space-y-2">
                  {cols.map((p) => {
                    const prog = calculateProjectProgress(p);
                    return (
                      <div
                        key={p.id}
                        draggable
                        onDragStart={() => setDragProjectId(p.id)}
                        onClick={() => setActiveProjectId(p.id)}
                        className="cursor-pointer rounded-lg border border-border bg-card p-2.5 hover:border-[#8B5CF6]/50 space-y-2"
                      >
                        <div className="flex items-center justify-between text-[10px] text-muted">
                          <span>Month {p.monthNumber}</span>
                          <span>{prog}%</span>
                        </div>
                        <div className="text-xs font-semibold leading-snug line-clamp-2">
                          {p.title}
                        </div>
                        <ProgressBar value={prog} color="cyan" className="h-1.5" />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {tab === "list" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.projects.map((p) => {
            const prog = calculateProjectProgress(p);
            return (
              <Card key={p.id} className="flex flex-col justify-between p-4 space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="purple">Month {p.monthNumber}</Badge>
                    <Badge variant={p.status === "Completed" ? "success" : "cyan"}>
                      {p.status}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{p.title}</h3>
                  <p className="text-xs text-muted line-clamp-2">{p.problemStatement}</p>
                  <div className="flex flex-wrap gap-1">
                    {p.techStack.slice(0, 4).map((t) => (
                      <Badge key={t} variant="muted">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted">Milestones</span>
                    <span className="font-medium">{prog}%</span>
                  </div>
                  <ProgressBar value={prog} />
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => setActiveProjectId(p.id)}
                  >
                    <FolderKanban className="h-3.5 w-3.5" /> Open Workspace
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* PORTFOLIO PREVIEW */}
      {tab === "portfolio" && (
        <div className="space-y-4">
          <Card className="border-[#06B6D4]/30 bg-[#06B6D4]/5 p-4 text-xs">
            Only projects explicitly marked <strong>&quot;Show in Portfolio Preview&quot;</strong>{" "}
            inside their workspace appear here. Nothing is ever published automatically.
          </Card>

          {portfolioProjects.length === 0 ? (
            <Card className="p-8 text-center text-xs text-muted">
              No projects selected for portfolio preview yet. Open any project and toggle &quot;Show in
              Portfolio Preview&quot;.
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {portfolioProjects.map((p) => (
                <Card key={p.id} className="overflow-hidden">
                  <CardHeader>
                    <CardTitle>{p.title}</CardTitle>
                    <Badge variant="success">Month {p.monthNumber}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <p className="text-muted">{p.expectedOutcome}</p>
                    <div>
                      <span className="font-semibold">Architecture: </span>
                      <span className="text-muted">{p.architecture}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.techStack.map((t) => (
                        <Badge key={t} variant="purple">
                          {t}
                        </Badge>
                      ))}
                    </div>
                    {p.screenshots.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {p.screenshots.map((s) => (
                          <img
                            key={s.id}
                            src={s.dataUrl}
                            alt={s.name}
                            className="h-28 w-full rounded-lg object-cover border border-border"
                          />
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      {p.githubUrl && (
                        <a
                          href={p.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#06B6D4] hover:underline"
                        >
                          <GitBranch className="h-3.5 w-3.5" /> GitHub
                        </a>
                      )}
                      {p.liveDemoUrl && (
                        <a
                          href={p.liveDemoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#8B5CF6] hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5" /> Live Demo <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PROJECT WORKSPACE MODAL */}
      <Modal
        open={Boolean(activeProject)}
        onClose={() => setActiveProjectId(null)}
        title={activeProject?.title ?? "Project Details"}
        description={
          activeProject
            ? `Month ${activeProject.monthNumber} · Progress ${calculateProjectProgress(activeProject)}%`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {activeProject && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-muted">Workflow Status</label>
                <Select
                  value={activeProject.status}
                  onChange={(e) =>
                    setProjectStatus(activeProject.id, e.target.value as ProjectStatus)
                  }
                  className="mt-1 w-full text-xs"
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="text-muted">Start Date</label>
                <Input
                  type="date"
                  value={activeProject.startDate ?? ""}
                  onChange={(e) =>
                    updateProject(activeProject.id, { startDate: e.target.value || null })
                  }
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Deadline</label>
                <Input
                  type="date"
                  value={activeProject.deadline ?? ""}
                  onChange={(e) =>
                    updateProject(activeProject.id, { deadline: e.target.value || null })
                  }
                  className="mt-1 h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-muted">Problem Statement</label>
                <Textarea
                  value={activeProject.problemStatement}
                  onChange={(e) =>
                    updateProject(activeProject.id, { problemStatement: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Expected Outcome</label>
                <Textarea
                  value={activeProject.expectedOutcome}
                  onChange={(e) =>
                    updateProject(activeProject.id, { expectedOutcome: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-muted">System Architecture</label>
              <Input
                value={activeProject.architecture}
                onChange={(e) => updateProject(activeProject.id, { architecture: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-muted">GitHub Repository URL</label>
                <Input
                  type="url"
                  value={activeProject.githubUrl}
                  onChange={(e) => updateProject(activeProject.id, { githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Live Demo URL</label>
                <Input
                  type="url"
                  value={activeProject.liveDemoUrl}
                  onChange={(e) => updateProject(activeProject.id, { liveDemoUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {/* Milestones */}
            <div className="space-y-2 rounded-lg border border-border p-3">
              <div className="font-semibold">Implementation Milestones</div>
              {activeProject.milestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleProjectMilestone(activeProject.id, m.id)}
                  className="flex w-full items-center gap-2 text-left py-1 hover:text-[#8B5CF6]"
                >
                  {m.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted" />
                  )}
                  <span className={m.completed ? "line-through text-muted" : ""}>{m.title}</span>
                </button>
              ))}
              <div className="flex gap-2 pt-1">
                <Input
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder="Add milestone..."
                  className="h-8 text-xs"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (!newMilestone.trim()) return;
                    updateProject(activeProject.id, {
                      milestones: [
                        ...activeProject.milestones,
                        { id: generateId("ms"), title: newMilestone.trim(), completed: false, dueDate: null },
                      ],
                    });
                    setNewMilestone("");
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Feature Checklist */}
            <div className="space-y-1.5 rounded-lg border border-border p-3">
              <div className="font-semibold">Feature Checklist</div>
              {activeProject.featureChecklist.map((feat) => (
                <label key={feat.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={feat.completed}
                    onChange={() =>
                      updateProject(activeProject.id, {
                        featureChecklist: activeProject.featureChecklist.map((f) =>
                          f.id === feat.id ? { ...f, completed: !f.completed } : f
                        ),
                      })
                    }
                    className="accent-[#8B5CF6]"
                  />
                  <span className={feat.completed ? "line-through text-muted" : ""}>
                    {feat.label}
                  </span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-muted">Documentation & Architecture Notes</label>
                <Textarea
                  value={activeProject.documentation}
                  onChange={(e) =>
                    updateProject(activeProject.id, { documentation: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Testing Results & Benchmarks</label>
                <Textarea
                  value={activeProject.testingResults}
                  onChange={(e) =>
                    updateProject(activeProject.id, { testingResults: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Challenges Faced</label>
                <Textarea
                  value={activeProject.challengesFaced}
                  onChange={(e) =>
                    updateProject(activeProject.id, { challengesFaced: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-muted">Lessons Learned</label>
                <Textarea
                  value={activeProject.lessonsLearned}
                  onChange={(e) =>
                    updateProject(activeProject.id, { lessonsLearned: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {/* Screenshots + Portfolio Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeProject.portfolioReady}
                    onChange={(e) =>
                      updateProject(activeProject.id, { portfolioReady: e.target.checked })
                    }
                    className="accent-[#22C55E]"
                  />
                  <span>Portfolio Ready</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeProject.showInPortfolio}
                    onChange={(e) =>
                      updateProject(activeProject.id, { showInPortfolio: e.target.checked })
                    }
                    className="accent-[#8B5CF6]"
                  />
                  <span>Show in Portfolio Preview</span>
                </label>
              </div>

              <label className="cursor-pointer rounded-lg border border-border px-3 py-1.5 hover:bg-card-elevated">
                Upload Screenshot
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleScreenshotUpload(activeProject, e)}
                />
              </label>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-muted">Loading Projects...</div>}>
      <ProjectsContent />
    </Suspense>
  );
}
