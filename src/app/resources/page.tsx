"use client";

import React, { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { ResourceCategory } from "@/types";
import { Bookmark, CheckCircle2, ExternalLink, Plus, Search, Star } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

const CATEGORIES: ResourceCategory[] = [
  "Documentation",
  "YouTube",
  "Courses",
  "Research Papers",
  "GitHub Repositories",
  "Blogs",
  "Books",
  "Practice Platforms",
];

export default function ResourcesPage() {
  const { data, addResource, updateResource } = useAppStore();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [provider, setProvider] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("Documentation");
  const [tagsText, setTagsText] = useState("");
  const [notes, setNotes] = useState("");

  if (!data) return null;

  const q = search.trim().toLowerCase();
  const resources = data.resources.filter((r) => {
    if (catFilter !== "all" && r.category !== catFilter) return false;
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.provider.toLowerCase().includes(q) ||
      r.topicTags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    addResource({
      title: title.trim(),
      url: url.trim(),
      provider: provider.trim() || "Custom",
      category,
      topicTags: tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      rating: null,
      bookmarked: false,
      completed: false,
      notes: notes.trim(),
    });
    setTitle("");
    setUrl("");
    setProvider("");
    setTagsText("");
    setNotes("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Learning Resource Library</h1>
          <p className="text-xs text-muted">
            Curated verified official docs, courses, channels, and platforms ({data.resources.length} resources)
          </p>
        </div>
        <Button size="sm" variant="primary" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Resource
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search DeepLearning.AI, Hugging Face, PyTorch, Karpathy..."
            className="pl-9"
          />
        </div>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resources.map((r) => (
          <Card key={r.id} className="p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="cyan">{r.category}</Badge>
                <span className="text-[11px] text-muted">{r.provider}</span>
              </div>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-2 text-sm font-semibold text-foreground hover:text-[#8B5CF6]"
              >
                <span>{r.title}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              </a>
              <p className="text-xs text-muted">{r.notes}</p>
              <div className="flex flex-wrap gap-1">
                {r.topicTags.map((tag) => (
                  <Badge key={tag} variant="muted">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => updateResource(r.id, { rating: star })}
                    className={
                      (r.rating ?? 0) >= star
                        ? "text-[#F59E0B]"
                        : "text-muted hover:text-foreground"
                    }
                    aria-label={`Rate ${r.title} ${star} stars`}
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateResource(r.id, { bookmarked: !r.bookmarked })}
                  className={r.bookmarked ? "text-[#F59E0B]" : "text-muted hover:text-foreground"}
                >
                  <Bookmark className="h-4 w-4" />
                </button>
                <Button
                  size="sm"
                  variant={r.completed ? "secondary" : "outline"}
                  onClick={() => updateResource(r.id, { completed: !r.completed })}
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 ${r.completed ? "text-[#22C55E]" : ""}`} />
                  {r.completed ? "Completed" : "Mark Done"}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Learning Resource">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resource Title" />
          <Input required type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
          <div className="grid grid-cols-2 gap-2">
            <Input value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="Provider (e.g., Anthropic)" />
            <Select value={category} onChange={(e) => setCategory(e.target.value as ResourceCategory)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Tags (comma-separated)" />
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes..." />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Resource</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
