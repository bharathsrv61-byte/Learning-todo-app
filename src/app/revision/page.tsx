"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import type { RevisionRating } from "@/types";
import { toLocalDateKey } from "@/lib/utils";
import { AlertTriangle, Brain, Layers, Plus, RefreshCw } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";

export default function RevisionCenterPage() {
  const { data, reviewTopicRevision, addFlashcard, reviewFlashcard } = useAppStore();
  const [tab, setTab] = useState<"queue" | "flashcards" | "weak" | "history">("queue");
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [fcFront, setFcFront] = useState("");
  const [fcBack, setFcBack] = useState("");
  const [fcTopicId, setFcTopicId] = useState("");

  const todayKey = toLocalDateKey();

  const { dueRevisions, upcomingRevisions, weakTopics, dueFlashcards } = useMemo(() => {
    if (!data) {
      return { dueRevisions: [], upcomingRevisions: [], weakTopics: [], dueFlashcards: [] };
    }
    return {
      dueRevisions: data.revisions
        .filter((r) => r.nextReviewDate <= todayKey)
        .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate)),
      upcomingRevisions: data.revisions
        .filter((r) => r.nextReviewDate > todayKey)
        .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate)),
      weakTopics: data.topics.filter(
        (t) =>
          t.status === "Needs Revision" ||
          (t.confidenceRating !== null && t.confidenceRating <= 2) ||
          (t.assessmentScore !== null && t.assessmentScore < 60)
      ),
      dueFlashcards: data.flashcards.filter((f) => f.nextReviewDate <= todayKey),
    };
  }, [data, todayKey]);

  if (!data) return null;

  const topicMap = new Map(data.topics.map((t) => [t.id, t]));

  const handleAddFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcFront.trim() || !fcBack.trim()) return;
    addFlashcard({
      topicId: fcTopicId || null,
      front: fcFront.trim(),
      back: fcBack.trim(),
    });
    setFcFront("");
    setFcBack("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Smart Revision Center</h1>
          <p className="text-xs text-muted">
            Spaced repetition ladder (1d → 3d → 7d → 14d → 30d → 60d → 90d) · Weak topic detection & flashcards
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["queue", `Revision Queue (${dueRevisions.length})`],
              ["flashcards", `Flashcards (${data.flashcards.length})`],
              ["weak", `Weak Topics (${weakTopics.length})`],
              ["history", "History"],
            ] as const
          ).map(([t, label]) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? "primary" : "outline"}
              onClick={() => setTab(t)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {tab === "queue" && (
        <div className="space-y-4">
          {dueRevisions.length === 0 ? (
            <EmptyState
              icon={<RefreshCw className="h-5 w-5" />}
              title="All caught up on revisions!"
              description="Topics automatically enter your spaced repetition queue when you mark them Completed, or you can schedule a revision date on any Topic Detail page."
            />
          ) : (
            dueRevisions.map((rev) => {
              const topic = topicMap.get(rev.topicId);
              if (!topic) return null;
              const isOverdue = rev.nextReviewDate < todayKey;
              return (
                <Card key={rev.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/topics/${topic.id}`}
                          className="text-base font-semibold hover:text-[#8B5CF6]"
                        >
                          {topic.title}
                        </Link>
                        {isOverdue && <Badge variant="danger">Overdue ({rev.nextReviewDate})</Badge>}
                        <Badge variant="cyan">Interval: {rev.intervalDays}d</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted">{topic.learningObjective}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-muted mr-1">Rate recall:</span>
                    {(
                      [
                        ["Again", "danger", "1d"],
                        ["Hard", "outline", "1.2x"],
                        ["Good", "secondary", "Next step"],
                        ["Easy", "primary", "Jump 2 steps"],
                      ] as const
                    ).map(([rating, variant, hint]) => (
                      <Button
                        key={rating}
                        size="sm"
                        variant={variant}
                        onClick={() => reviewTopicRevision(topic.id, rating as RevisionRating)}
                      >
                        {rating} <span className="text-[10px] opacity-75">({hint})</span>
                      </Button>
                    ))}
                  </div>
                </Card>
              );
            })
          )}

          {upcomingRevisions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Scheduled Revisions ({upcomingRevisions.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {upcomingRevisions.slice(0, 10).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                  >
                    <Link href={`/topics/${r.topicId}`} className="font-medium hover:text-[#8B5CF6]">
                      {topicMap.get(r.topicId)?.title ?? r.topicId}
                    </Link>
                    <div className="flex items-center gap-2">
                      <Badge variant="muted">Every {r.intervalDays}d</Badge>
                      <span className="font-mono text-muted">{r.nextReviewDate}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {tab === "flashcards" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="p-4 h-fit">
            <h3 className="text-sm font-semibold mb-3">Create Flashcard</h3>
            <form onSubmit={handleAddFlashcard} className="space-y-2.5">
              <Select
                value={fcTopicId}
                onChange={(e) => setFcTopicId(e.target.value)}
                className="w-full text-xs"
              >
                <option value="">General AI Flashcard</option>
                {data.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </Select>
              <Input
                required
                value={fcFront}
                onChange={(e) => setFcFront(e.target.value)}
                placeholder="Front (Question / Concept)"
              />
              <Textarea
                required
                value={fcBack}
                onChange={(e) => setFcBack(e.target.value)}
                placeholder="Back (Answer / Formula / Intuition)"
              />
              <Button type="submit" size="sm" variant="primary" className="w-full">
                <Plus className="h-3.5 w-3.5" /> Add Flashcard
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-2 space-y-3">
            {data.flashcards.length === 0 ? (
              <EmptyState
                icon={<Layers className="h-5 w-5" />}
                title="No flashcards created yet"
                description="Create active-recall flashcards for formulas, architectures, and interview questions."
              />
            ) : (
              data.flashcards.map((fc) => {
                const flipped = flippedId === fc.id;
                const isDue = fc.nextReviewDate <= todayKey;
                return (
                  <Card key={fc.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <Badge variant={isDue ? "warning" : "muted"}>
                        {isDue ? "Due for review" : `Next: ${fc.nextReviewDate}`}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setFlippedId(flipped ? null : fc.id)}
                      >
                        {flipped ? "Hide Answer" : "Reveal Answer"}
                      </Button>
                    </div>
                    <div className="text-sm font-semibold">{fc.front}</div>
                    {flipped && (
                      <div className="rounded-lg border border-border bg-background/60 p-3 text-xs">
                        {fc.back}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {(["Again", "Hard", "Good", "Easy"] as const).map((r) => (
                        <Button
                          key={r}
                          size="sm"
                          variant="outline"
                          onClick={() => reviewFlashcard(fc.id, r)}
                        >
                          {r}
                        </Button>
                      ))}
                    </div>
                  </Card>
                );
              })
            )}
            {dueFlashcards.length > 0 && (
              <div className="text-xs text-muted">{dueFlashcards.length} flashcards due today.</div>
            )}
          </div>
        </div>
      )}

      {tab === "weak" && (
        <div className="space-y-3">
          {weakTopics.length === 0 ? (
            <EmptyState
              icon={<Brain className="h-5 w-5" />}
              title="No weak topics detected"
              description="Topics rated <= 2 confidence, scored < 60% in self-assessment, or marked Needs Revision appear here automatically."
            />
          ) : (
            weakTopics.map((t) => (
              <Card key={t.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                    <Link href={`/topics/${t.id}`} className="text-sm font-semibold hover:text-[#8B5CF6]">
                      {t.title}
                    </Link>
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Status: {t.status} · Confidence: {t.confidenceRating ?? "Unrated"} · Assessment:{" "}
                    {t.assessmentScore !== null ? `${t.assessmentScore}%` : "Not taken"}
                  </div>
                </div>
                <Link href={`/topics/${t.id}`}>
                  <Button size="sm" variant="primary">
                    Review Now
                  </Button>
                </Link>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "history" && (
        <Card className="p-4 space-y-2">
          {data.revisions.flatMap((r) =>
            r.history.map((h, idx) => ({
              key: `${r.id}-${idx}`,
              title: topicMap.get(r.topicId)?.title ?? r.topicId,
              ...h,
            }))
          ).length === 0 ? (
            <p className="text-xs text-muted">No revision reviews recorded yet.</p>
          ) : (
            data.revisions.flatMap((r) =>
              r.history.map((h, idx) => (
                <div
                  key={`${r.id}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <span className="font-medium">
                    {topicMap.get(r.topicId)?.title ?? r.topicId}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="purple">{h.rating}</Badge>
                    <span className="text-muted">Next +{h.intervalDays}d</span>
                    <span className="font-mono text-muted">{h.date}</span>
                  </div>
                </div>
              ))
            )
          )}
        </Card>
      )}
    </div>
  );
}
