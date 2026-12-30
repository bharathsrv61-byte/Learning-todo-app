"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import {
  BookOpen,
  CalendarCheck,
  FileText,
  FolderKanban,
  Library,
  Plus,
  Search,
  Sigma,
  Sparkles,
  Timer,
  Play,
  Clock,
} from "lucide-react";
import { Modal } from "@/components/ui/primitives";

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  href?: string;
  action?: () => void;
  icon: React.ReactNode;
}

export function CommandPalette() {
  const router = useRouter();
  const { data, commandPaletteOpen, setCommandPaletteOpen } = useAppStore();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [commandPaletteOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    if (!data) return [];
    const quickActions: PaletteItem[] = [
      {
        id: "qa-continue",
        group: "Quick Actions",
        title: "Continue Learning",
        subtitle: "Jump to your next active roadmap topic",
        icon: <Play className="h-4 w-4 text-[#8B5CF6]" />,
        action: () => {
          const next =
            data.topics.find((t) => t.status === "In Progress") ??
            data.topics.find((t) => t.status === "Not Started");
          router.push(next ? `/topics/${next.id}` : "/roadmap");
        },
      },
      {
        id: "qa-add-task",
        group: "Quick Actions",
        title: "Add New Task",
        subtitle: "Open All Tasks and create a custom learning task",
        href: "/tasks?new=1",
        icon: <Plus className="h-4 w-4 text-[#22C55E]" />,
      },
      {
        id: "qa-timer",
        group: "Quick Actions",
        title: "Start Focus Timer",
        subtitle: "Launch Pomodoro / Deep Work study session",
        href: "/timer",
        icon: <Timer className="h-4 w-4 text-[#06B6D4]" />,
      },
      {
        id: "qa-note",
        group: "Quick Actions",
        title: "Create Note",
        subtitle: "Open Knowledge Base & create a Markdown note",
        href: "/notes?new=1",
        icon: <FileText className="h-4 w-4 text-[#8B5CF6]" />,
      },
      {
        id: "qa-today",
        group: "Quick Actions",
        title: "Open Today's Tasks",
        subtitle: "View scheduled topics & slots for today",
        href: "/today",
        icon: <CalendarCheck className="h-4 w-4 text-[#F59E0B]" />,
      },
      {
        id: "qa-mentor",
        group: "Quick Actions",
        title: "Open AI Mentor",
        subtitle: "Get topic explanations, quizzes, or study advice",
        href: "/mentor",
        icon: <Sparkles className="h-4 w-4 text-[#8B5CF6]" />,
      },
      {
        id: "qa-resource",
        group: "Quick Actions",
        title: "Add Learning Resource",
        subtitle: "Save a course, video, or documentation link",
        href: "/resources?new=1",
        icon: <Library className="h-4 w-4 text-[#06B6D4]" />,
      },
      {
        id: "qa-log-time",
        group: "Quick Actions",
        title: "Log Study Time",
        subtitle: "Record manual study minutes or start stopwatch",
        href: "/timer?manual=1",
        icon: <Clock className="h-4 w-4 text-[#22C55E]" />,
      },
    ];

    const topicItems: PaletteItem[] = data.topics.map((t) => ({
      id: `top-${t.id}`,
      group: "Topics & Tasks",
      title: t.title,
      subtitle: `${t.status} · ${t.difficulty} · ${t.estimatedMinutes}m`,
      href: `/topics/${t.id}`,
      icon: <BookOpen className="h-4 w-4 text-[#8B5CF6]" />,
    }));

    const projectItems: PaletteItem[] = data.projects.map((p) => ({
      id: `prj-${p.id}`,
      group: "Projects",
      title: p.title,
      subtitle: `Month ${p.monthNumber} · ${p.status}`,
      href: `/projects?selected=${p.id}`,
      icon: <FolderKanban className="h-4 w-4 text-[#06B6D4]" />,
    }));

    const noteItems: PaletteItem[] = data.notes.map((n) => ({
      id: `note-${n.id}`,
      group: "Notes",
      title: n.title,
      subtitle: `${n.folder} · ${n.tags.join(", ") || "No tags"}`,
      href: `/notes?id=${n.id}`,
      icon: <FileText className="h-4 w-4 text-muted" />,
    }));

    const paperItems: PaletteItem[] = data.researchPapers.map((p) => ({
      id: `pap-${p.id}`,
      group: "Research Papers",
      title: p.title,
      subtitle: `${p.publicationYear} · ${p.status}`,
      href: `/papers?id=${p.id}`,
      icon: <BookOpen className="h-4 w-4 text-[#F59E0B]" />,
    }));

    const resourceItems: PaletteItem[] = data.resources.map((r) => ({
      id: `res-${r.id}`,
      group: "Resources",
      title: r.title,
      subtitle: `${r.provider} · ${r.category}`,
      href: `/resources`,
      icon: <Library className="h-4 w-4 text-[#06B6D4]" />,
    }));

    const formulaItems: PaletteItem[] = data.formulas.map((f) => ({
      id: `math-${f.id}`,
      group: "Math Formulas",
      title: f.title,
      subtitle: `${f.category} · ${f.difficulty}`,
      href: `/math?formula=${f.id}`,
      icon: <Sigma className="h-4 w-4 text-[#8B5CF6]" />,
    }));

    const all = [
      ...quickActions,
      ...topicItems,
      ...projectItems,
      ...noteItems,
      ...paperItems,
      ...resourceItems,
      ...formulaItems,
    ];

    const q = query.trim().toLowerCase();
    if (!q) return [...quickActions, ...topicItems.slice(0, 8)];
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 25);
  }, [data, query, router]);

  const executeItem = (item: PaletteItem) => {
    setCommandPaletteOpen(false);
    if (item.action) {
      item.action();
    } else if (item.href) {
      router.push(item.href);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(items.length - 1, prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      executeItem(items[activeIndex]);
    }
  };

  return (
    <Modal
      open={commandPaletteOpen}
      onClose={() => setCommandPaletteOpen(false)}
      title="Command Palette"
      description="Search topics, projects, notes, papers, formulas, or run quick actions."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-3" onKeyDown={handleKeyDown}>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command or search across 412+ topics, papers, formulas..."
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-4 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          />
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-border/40 rounded-lg border border-border bg-background/50">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted">
              No matching topics, notes, or commands found.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => executeItem(item)}
                className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                  idx === activeIndex ? "bg-[#8B5CF6]/15" : "hover:bg-card-elevated"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">{item.icon}</div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">{item.title}</div>
                    <div className="truncate text-xs text-muted">{item.subtitle}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded bg-card-elevated px-2 py-0.5 text-[10px] font-medium text-muted">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
