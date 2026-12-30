"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import type { DifficultyLevel, PriorityLevel, Topic, TopicStatus } from "@/types";
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Copy,
  GripVertical,
  LayoutGrid,
  List,
  Calendar as CalendarIcon,
  GitBranch,
  Plus,
  Search,
  Trash2,
  GanttChart,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

type ViewMode = "list" | "kanban" | "calendar" | "timeline" | "tree";

const STATUSES: TopicStatus[] = [
  "Not Started",
  "In Progress",
  "Completed",
  "Needs Revision",
  "Paused",
  "Skipped",
];

export default function AllTasksPage() {
  const {
    data,
    setTopicStatus,
    addCustomTopic,
    duplicateTopic,
    deleteTopic,
    reorderTopics,
    bulkUpdateTopicStatus,
    updateTopic,
  } = useAppStore();

  const [view, setView] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"order" | "priority" | "duration" | "title">("order");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  // Add/Edit Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Topic | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formPhaseId, setFormPhaseId] = useState("phase-1");
  const [formDifficulty, setFormDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [formPriority, setFormPriority] = useState<PriorityLevel>("High");
  const [formMinutes, setFormMinutes] = useState(60);
  const [formDueDate, setFormDueDate] = useState("");
  const [formDesc, setFormDesc] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const list = data.topics.filter((t) => {
      if (phaseFilter !== "all" && t.phaseId !== phaseFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (difficultyFilter !== "all" && t.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        t.description.toLowerCase().includes(q)
      );
    });

    const prioRank: Record<PriorityLevel, number> = {
      Critical: 0,
      High: 1,
      Medium: 2,
      Low: 3,
    };

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "duration") return b.estimatedMinutes - a.estimatedMinutes;
      if (sortBy === "priority") return prioRank[a.priority] - prioRank[b.priority];
      return a.orderIndex - b.orderIndex;
    });
  }, [data, search, phaseFilter, statusFilter, difficultyFilter, sortBy]);

  if (!data) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const mod = data.modules.find((m) => m.phaseId === formPhaseId) ?? data.modules[0];
    addCustomTopic({
      title: formTitle.trim(),
      phaseId: formPhaseId,
      moduleId: mod.id,
      difficulty: formDifficulty,
      priority: formPriority,
      estimatedMinutes: Number(formMinutes) || 60,
      dueDate: formDueDate || null,
      description: formDesc.trim() || undefined,
    });
    setFormTitle("");
    setFormDesc("");
    setFormDueDate("");
    setTaskModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">All Learning Tasks</h1>
          <p className="text-xs text-muted">
            Showing {filtered.length} of {data.topics.length} topics · Drag to reorder or switch views
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
            {(
              [
                ["list", List, "List"],
                ["kanban", LayoutGrid, "Kanban"],
                ["calendar", CalendarIcon, "Calendar"],
                ["timeline", GanttChart, "Timeline"],
                ["tree", GitBranch, "Tree"],
              ] as const
            ).map(([mode, Icon, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  view === mode
                    ? "bg-[#8B5CF6]/20 text-[#A78BFA]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <Button size="sm" variant="primary" onClick={() => setTaskModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Task
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, tags, descriptions..."
            className="pl-9"
          />
        </div>

        <Select value={phaseFilter} onChange={(e) => setPhaseFilter(e.target.value)}>
          <option value="all">All Phases (12 Months)</option>
          {data.phases.map((p) => (
            <option key={p.id} value={p.id}>
              Month {p.monthNumber}: {p.title.replace(/^Month \d+ — /, "")}
            </option>
          ))}
        </Select>

        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>

        <div className="flex gap-2">
          <Select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="flex-1"
          >
            <option value="all">Difficulty</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Exploratory">Exploratory</option>
          </Select>

          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="flex-1"
          >
            <option value="order">Order</option>
            <option value="priority">Priority</option>
            <option value="duration">Duration</option>
            <option value="title">Title</option>
          </Select>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-2 border-[#8B5CF6]/40 bg-[#8B5CF6]/10 p-3">
          <span className="text-xs font-medium">
            {selectedIds.length} task{selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {STATUSES.map((st) => (
              <Button
                key={st}
                size="sm"
                variant="outline"
                onClick={() => {
                  bulkUpdateTopicStatus(selectedIds, st);
                  setSelectedIds([]);
                }}
              >
                Mark {st}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </Card>
      )}

      {/* VIEW 1: LIST VIEW */}
      {view === "list" && (
        <Card className="divide-y divide-border overflow-hidden">
          {filtered.slice(0, 150).map((topic) => {
            const done = topic.status === "Completed";
            const selected = selectedIds.includes(topic.id);
            return (
              <div
                key={topic.id}
                draggable
                onDragStart={() => setDraggedId(topic.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedId && draggedId !== topic.id) {
                    reorderTopics(draggedId, topic.id);
                  }
                  setDraggedId(null);
                }}
                className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between hover:bg-card-elevated/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted" />
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleSelect(topic.id)}
                    aria-label={`Select ${topic.title}`}
                    className="h-3.5 w-3.5 accent-[#8B5CF6]"
                  />
                  <button
                    type="button"
                    onClick={() => setTopicStatus(topic.id, done ? "In Progress" : "Completed")}
                    aria-label={`Toggle completion for ${topic.title}`}
                    className="shrink-0 text-muted hover:text-[#22C55E]"
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <Link
                      href={`/topics/${topic.id}`}
                      className={`block truncate text-sm font-medium hover:text-[#8B5CF6] ${
                        done ? "line-through text-muted" : "text-foreground"
                      }`}
                    >
                      {topic.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                      <span>{topic.difficulty}</span>
                      <span>·</span>
                      <span>{topic.priority}</span>
                      <span>·</span>
                      <span>{topic.estimatedMinutes}m</span>
                      {topic.dueDate && (
                        <>
                          <span>·</span>
                          <span>Due {topic.dueDate}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <Select
                    aria-label={`Status for ${topic.title}`}
                    value={topic.status}
                    onChange={(e) => setTopicStatus(topic.id, e.target.value as TopicStatus)}
                    className="h-7 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>

                  <button
                    type="button"
                    title="Bookmark"
                    onClick={() => updateTopic(topic.id, { bookmarked: !topic.bookmarked })}
                    className={`rounded p-1.5 ${
                      topic.bookmarked ? "text-[#F59E0B]" : "text-muted hover:text-foreground"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="Duplicate task"
                    onClick={() => duplicateTopic(topic.id)}
                    className="rounded p-1.5 text-muted hover:text-foreground"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="Delete task"
                    onClick={() => setDeleteTarget(topic)}
                    className="rounded p-1.5 text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length > 150 && (
            <div className="p-3 text-center text-xs text-muted">
              Showing top 150 matching tasks. Narrow filters to view specific items.
            </div>
          )}
        </Card>
      )}

      {/* VIEW 2: KANBAN BOARD */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6 overflow-x-auto">
          {STATUSES.map((colStatus) => {
            const colTopics = filtered.filter((t) => t.status === colStatus);
            return (
              <div
                key={colStatus}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedId) {
                    setTopicStatus(draggedId, colStatus);
                    setDraggedId(null);
                  }
                }}
                className="flex flex-col rounded-xl border border-border bg-card/60 p-2.5 min-h-[360px]"
              >
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold">{colStatus}</span>
                  <Badge variant="muted">{colTopics.length}</Badge>
                </div>
                <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
                  {colTopics.slice(0, 40).map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDraggedId(t.id)}
                      className="cursor-grab rounded-lg border border-border bg-card p-2.5 shadow-sm hover:border-[#8B5CF6]/50"
                    >
                      <Link
                        href={`/topics/${t.id}`}
                        className="text-xs font-medium text-foreground hover:text-[#8B5CF6] line-clamp-2"
                      >
                        {t.title}
                      </Link>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted">
                        <span>{t.difficulty}</span>
                        <span>{t.estimatedMinutes}m</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: CALENDAR VIEW */}
      {view === "calendar" && (
        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold">Tasks with Due Dates & Scheduled Topics</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered
              .filter((t) => t.dueDate)
              .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
              .map((t) => (
                <Link
                  key={t.id}
                  href={`/topics/${t.id}`}
                  className="rounded-lg border border-border bg-background/50 p-3 hover:border-[#8B5CF6]/40"
                >
                  <div className="font-mono text-xs text-[#06B6D4]">{t.dueDate}</div>
                  <div className="mt-1 text-sm font-medium">{t.title}</div>
                  <div className="mt-1 text-xs text-muted">{t.status}</div>
                </Link>
              ))}
          </div>
          {filtered.filter((t) => t.dueDate).length === 0 && (
            <p className="text-xs text-muted">
              No explicit due dates set on filtered tasks yet. Open any task or use Learning Calendar to view the 365-day auto-generated schedule.
            </p>
          )}
        </Card>
      )}

      {/* VIEW 4: TIMELINE VIEW */}
      {view === "timeline" && (
        <Card className="p-4 space-y-4">
          {data.phases.map((ph) => {
            const phTopics = filtered.filter((t) => t.phaseId === ph.id);
            if (phTopics.length === 0) return null;
            const done = phTopics.filter((t) => t.status === "Completed").length;
            return (
              <div key={ph.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{ph.title}</span>
                  <span className="text-muted">
                    {done}/{phTopics.length} completed
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {phTopics.map((t) => (
                    <Link
                      key={t.id}
                      href={`/topics/${t.id}`}
                      title={`${t.title} (${t.status})`}
                      className={`h-4 w-4 rounded-sm transition-transform hover:scale-125 ${
                        t.status === "Completed"
                          ? "bg-[#22C55E]"
                          : t.status === "In Progress"
                            ? "bg-[#06B6D4]"
                            : t.status === "Needs Revision"
                              ? "bg-[#F59E0B]"
                              : "bg-card-elevated border border-border"
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* VIEW 5: TREE VIEW */}
      {view === "tree" && (
        <Card className="p-4 space-y-3">
          {data.phases.map((ph) => {
            const mods = data.modules.filter((m) => m.phaseId === ph.id);
            return (
              <details key={ph.id} open={ph.monthNumber === 1} className="rounded-lg border border-border p-3">
                <summary className="cursor-pointer text-sm font-semibold text-foreground">
                  {ph.title}
                </summary>
                <div className="mt-2 ml-4 space-y-2 border-l border-border pl-3">
                  {mods.map((m) => {
                    const mTopics = filtered.filter((t) => t.moduleId === m.id);
                    if (mTopics.length === 0) return null;
                    return (
                      <div key={m.id} className="space-y-1">
                        <div className="text-xs font-semibold text-[#06B6D4]">{m.title}</div>
                        <div className="ml-3 space-y-1">
                          {mTopics.map((t) => (
                            <div key={t.id} className="flex items-center gap-2 text-xs">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  t.status === "Completed" ? "bg-[#22C55E]" : "bg-muted"
                                }`}
                              />
                              <Link href={`/topics/${t.id}`} className="hover:text-[#8B5CF6]">
                                {t.title}
                              </Link>
                              <span className="text-muted">({t.status})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </Card>
      )}

      {/* Add Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Add Custom Learning Task"
        description="Create an independent trackable topic with 10 structured subtasks."
      >
        <form onSubmit={handleCreateTask} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted">Topic Name</label>
            <Input
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g., Implement Speculative Decoding in vLLM"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted">Phase</label>
              <Select
                value={formPhaseId}
                onChange={(e) => setFormPhaseId(e.target.value)}
                className="mt-1 w-full"
              >
                {data.phases.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted">Estimated Minutes</label>
              <Input
                type="number"
                min={10}
                value={formMinutes}
                onChange={(e) => setFormMinutes(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted">Difficulty</label>
              <Select
                value={formDifficulty}
                onChange={(e) => setFormDifficulty(e.target.value as DifficultyLevel)}
                className="mt-1 w-full"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Exploratory">Exploratory</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted">Priority</label>
              <Select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as PriorityLevel)}
                className="mt-1 w-full"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted">Due Date</label>
              <Input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted">Description</label>
            <Textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Learning objective and practical notes..."
              className="mt-1"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Task Deletion"
        description={`Delete "${deleteTarget?.title}"? This removes the topic and its subtasks from your roadmap.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteTarget) deleteTopic(deleteTarget.id);
              setDeleteTarget(null);
            }}
          >
            Delete Task
          </Button>
        </div>
      </Modal>
    </div>
  );
}
