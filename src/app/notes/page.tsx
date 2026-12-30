"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { exportNoteAsMarkdown, exportNoteAsPdf } from "@/lib/export";
import { generateId } from "@/lib/utils";
import {
  Download,
  FileText,
  Folder,
  ImagePlus,
  Link2,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Textarea,
} from "@/components/ui/primitives";
import { MarkdownRenderer } from "@/components/common/MarkdownRenderer";

export default function NotesPage() {
  const { data, upsertNote, deleteNote } = useAppStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("All");
  const [previewMode, setPreviewMode] = useState<"split" | "edit" | "preview">("split");

  const notes = data?.notes ?? [];
  const folders = useMemo(() => {
    const set = new Set<string>(["General", "Quick Notes", "Mathematics", "Architectures", "Research"]);
    notes.forEach((n) => set.add(n.folder));
    return ["All", ...Array.from(set)];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (folderFilter !== "All" && n.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, search, folderFilter]);

  if (!data) return null;

  const activeNote =
    notes.find((n) => n.id === activeId) ?? filteredNotes[0] ?? null;

  const handleNewNote = () => {
    const created = upsertNote({
      title: "Untitled AI Note",
      content: "## Summary\n\n- Key insight:\n\n```python\n# Code example\n```\n\n$$\\text{Attention}(Q,K,V)=\\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$\n",
      folder: folderFilter === "All" ? "General" : folderFilter,
      tags: ["AI"],
    });
    setActiveId(created.id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeNote) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      upsertNote({
        ...activeNote,
        attachments: [
          ...activeNote.attachments,
          {
            id: generateId("att"),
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

  // Backlinks: other notes or topics referencing activeNote's linked topics
  const backlinks = activeNote
    ? notes.filter(
        (other) =>
          other.id !== activeNote.id &&
          (other.content.toLowerCase().includes(activeNote.title.toLowerCase()) ||
            other.linkedTopicIds.some((tid) => activeNote.linkedTopicIds.includes(tid)))
      )
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">My Notes & Knowledge Base</h1>
          <p className="text-xs text-muted">
            Markdown, KaTeX equations, code blocks, checklists, topic backlinks, and MD/PDF export
          </p>
        </div>

        <Button size="sm" variant="primary" onClick={handleNewNote}>
          <Plus className="h-3.5 w-3.5" /> New Note
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Sidebar: Folders & Note List */}
        <Card className="lg:col-span-4 p-3 space-y-3 h-fit">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Full-text search notes..."
              className="pl-8 h-8 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolderFilter(f)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                  folderFilter === f
                    ? "bg-[#8B5CF6]/20 text-[#A78BFA]"
                    : "bg-card-elevated text-muted hover:text-foreground"
                }`}
              >
                <Folder className="h-3 w-3" /> {f}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
            {filteredNotes.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">
                No notes yet. Click &quot;New Note&quot; to start writing.
              </p>
            ) : (
              filteredNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                    activeNote?.id === n.id
                      ? "border-[#8B5CF6] bg-[#8B5CF6]/10"
                      : "border-border hover:bg-card-elevated"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{n.title}</span>
                    {n.favorite && <Star className="h-3 w-3 shrink-0 text-[#F59E0B] fill-[#F59E0B]" />}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-muted">
                    <span>{n.folder}</span>
                    <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Right Editor */}
        <div className="lg:col-span-8">
          {!activeNote ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No note selected"
              description="Create a new personal AI engineering note with Markdown, KaTeX math, tables, and topic links."
              action={
                <Button size="sm" variant="primary" onClick={handleNewNote}>
                  Create First Note
                </Button>
              }
            />
          ) : (
            <Card className="p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <Input
                  value={activeNote.title}
                  onChange={(e) => upsertNote({ ...activeNote, title: e.target.value })}
                  className="max-w-sm font-semibold"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      upsertNote({ ...activeNote, favorite: !activeNote.favorite })
                    }
                    title="Favorite"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        activeNote.favorite ? "text-[#F59E0B] fill-[#F59E0B]" : ""
                      }`}
                    />
                  </Button>
                  <Button
                    size="sm"
                    variant={activeNote.isRevisionNote ? "secondary" : "ghost"}
                    onClick={() =>
                      upsertNote({
                        ...activeNote,
                        isRevisionNote: !activeNote.isRevisionNote,
                      })
                    }
                    title="Mark as Revision Note"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Revision
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => exportNoteAsMarkdown(activeNote)}
                  >
                    <Download className="h-3.5 w-3.5" /> MD
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => exportNoteAsPdf(activeNote)}
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      deleteNote(activeNote.id);
                      setActiveId(null);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Metadata row */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                <Input
                  value={activeNote.folder}
                  onChange={(e) => upsertNote({ ...activeNote, folder: e.target.value })}
                  placeholder="Folder"
                  className="h-8 text-xs"
                />
                <Input
                  value={activeNote.tags.join(", ")}
                  onChange={(e) =>
                    upsertNote({
                      ...activeNote,
                      tags: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Tags (comma-separated)"
                  className="h-8 text-xs"
                />
                <div className="flex items-center justify-end gap-1">
                  {(["edit", "split", "preview"] as const).map((m) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={previewMode === m ? "primary" : "outline"}
                      onClick={() => setPreviewMode(m)}
                      className="capitalize"
                    >
                      {m}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Editor + Live Preview */}
              <div
                className={`grid gap-3 ${
                  previewMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                }`}
              >
                {previewMode !== "preview" && (
                  <Textarea
                    value={activeNote.content}
                    onChange={(e) => upsertNote({ ...activeNote, content: e.target.value })}
                    className="min-h-[340px] font-mono text-xs"
                    placeholder="Write Markdown, ```python code```, tables, - [ ] checklists, or $$KaTeX$$..."
                  />
                )}
                {previewMode !== "edit" && (
                  <div className="min-h-[340px] rounded-lg border border-border bg-background/60 p-3 overflow-y-auto">
                    <MarkdownRenderer content={activeNote.content || "*Empty note*"} />
                  </div>
                )}
              </div>

              {/* Link Topics + Upload Image */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Link2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                  <select
                    aria-label="Link topic to note"
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      if (!activeNote.linkedTopicIds.includes(e.target.value)) {
                        upsertNote({
                          ...activeNote,
                          linkedTopicIds: [...activeNote.linkedTopicIds, e.target.value],
                        });
                      }
                    }}
                    className="h-8 rounded border border-border bg-background px-2 text-xs"
                  >
                    <option value="">+ Link Roadmap Topic...</option>
                    {data.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>

                  {activeNote.linkedTopicIds.map((tid) => {
                    const t = data.topics.find((x) => x.id === tid);
                    return t ? (
                      <Link key={tid} href={`/topics/${tid}`}>
                        <Badge variant="cyan">{t.title}</Badge>
                      </Link>
                    ) : null;
                  })}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 hover:bg-card-elevated">
                  <ImagePlus className="h-3.5 w-3.5" /> Attach Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>

              {activeNote.attachments.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activeNote.attachments.map((att) => (
                    <img
                      key={att.id}
                      src={att.dataUrl}
                      alt={att.name}
                      className="h-24 w-full rounded-lg object-cover border border-border"
                    />
                  ))}
                </div>
              )}

              {backlinks.length > 0 && (
                <div className="border-t border-border pt-2 text-xs">
                  <span className="text-muted">Backlinks: </span>
                  {backlinks.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveId(b.id)}
                      className="mr-2 text-[#8B5CF6] hover:underline"
                    >
                      {b.title}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
