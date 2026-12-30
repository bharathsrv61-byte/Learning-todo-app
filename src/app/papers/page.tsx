"use client";

import React, { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { PaperStatus, ResearchPaper } from "@/types";
import { ExternalLink, FileSpreadsheet, Plus } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

const PAPER_STATUSES: PaperStatus[] = [
  "Want to Read",
  "Reading",
  "Understood",
  "Implementing",
  "Implemented",
];

export default function ResearchPapersPage() {
  const { data, updatePaper, setPaperStatus, addPaper } = useAppStore();
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("");
  const [year, setYear] = useState(2024);
  const [arxivUrl, setArxivUrl] = useState("");
  const [category, setCategory] = useState("LLMs");
  const [abstract, setAbstract] = useState("");

  if (!data) return null;

  const papers = data.researchPapers.filter((p) =>
    statusFilter === "all" ? true : p.status === statusFilter
  );

  const activePaper = selectedPaper
    ? data.researchPapers.find((p) => p.id === selectedPaper.id) ?? null
    : null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !arxivUrl.trim()) return;
    addPaper({
      title: title.trim(),
      authors: authors.trim() || "Unknown",
      publicationYear: Number(year) || 2024,
      arxivUrl: arxivUrl.trim(),
      category,
      abstract: abstract.trim(),
      keyContributions: "",
      mathematicalConcepts: "",
      architectureNotes: "",
      implementationNotes: "",
      personalUnderstanding: "",
      status: "Want to Read",
      githubImplementationUrl: "",
    });
    setTitle("");
    setAuthors("");
    setArxivUrl("");
    setAbstract("");
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Research Paper Tracker</h1>
          <p className="text-xs text-muted">
            Verified foundational AI papers · Track understanding, math, architecture & implementations (+50 XP when Understood/Implemented)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {PAPER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Button size="sm" variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Paper
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {papers.map((p) => (
          <Card key={p.id} className="p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="purple">{p.category}</Badge>
                <span className="font-mono text-xs text-muted">{p.publicationYear}</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">{p.title}</h3>
              <p className="text-[11px] text-muted line-clamp-1">{p.authors}</p>
              <p className="text-xs text-muted line-clamp-2">{p.abstract}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
              <Select
                value={p.status}
                onChange={(e) => setPaperStatus(p.id, e.target.value as PaperStatus)}
                className="h-8 text-xs"
              >
                {PAPER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>

              <div className="flex items-center gap-2">
                <a
                  href={p.arxivUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#06B6D4] hover:underline"
                >
                  arXiv <ExternalLink className="h-3 w-3" />
                </a>
                <Button size="sm" variant="outline" onClick={() => setSelectedPaper(p)}>
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Notes
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Paper Notes Modal */}
      <Modal
        open={Boolean(activePaper)}
        onClose={() => setSelectedPaper(null)}
        title={activePaper?.title ?? ""}
        description={activePaper ? `${activePaper.authors} (${activePaper.publicationYear})` : ""}
        maxWidth="max-w-2xl"
      >
        {activePaper && (
          <div className="space-y-3 text-xs">
            <div>
              <strong className="text-muted">Key Contributions:</strong> {activePaper.keyContributions}
            </div>
            <div>
              <strong className="text-muted">Mathematical Concepts:</strong>{" "}
              {activePaper.mathematicalConcepts}
            </div>
            <div>
              <label className="text-muted">Architecture Notes</label>
              <Textarea
                value={activePaper.architectureNotes}
                onChange={(e) =>
                  updatePaper(activePaper.id, { architectureNotes: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-muted">Implementation Notes</label>
              <Textarea
                value={activePaper.implementationNotes}
                onChange={(e) =>
                  updatePaper(activePaper.id, { implementationNotes: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-muted">Personal Understanding Summary</label>
              <Textarea
                value={activePaper.personalUnderstanding}
                onChange={(e) =>
                  updatePaper(activePaper.id, { personalUnderstanding: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-muted">GitHub Implementation Link</label>
              <Input
                type="url"
                value={activePaper.githubImplementationUrl}
                onChange={(e) =>
                  updatePaper(activePaper.id, { githubImplementationUrl: e.target.value })
                }
                placeholder="https://github.com/..."
                className="mt-1 text-xs"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Add Paper Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Research Paper">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Paper Title" />
          <Input value={authors} onChange={(e) => setAuthors(e.target.value)} placeholder="Authors" />
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} placeholder="Year" />
            <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
          </div>
          <Input required type="url" value={arxivUrl} onChange={(e) => setArxivUrl(e.target.value)} placeholder="https://arxiv.org/abs/..." />
          <Textarea value={abstract} onChange={(e) => setAbstract(e.target.value)} placeholder="Abstract..." />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Paper</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
