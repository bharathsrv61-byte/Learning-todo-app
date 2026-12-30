"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import type { TopicStatus } from "@/types";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  ProgressBar,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { CodeBlock, MarkdownRenderer } from "@/components/common/MarkdownRenderer";
import { MermaidDiagram } from "@/components/common/MermaidDiagram";
import { generateId } from "@/lib/utils";

export default function TopicDetailPage() {
  const params = useParams<{ id: string }>();
  const topicId = params.id;
  const {
    data,
    setTopicStatus,
    toggleSubtask,
    addSubtask,
    updateTopic,
    submitAssessment,
    scheduleManualRevision,
  } = useAppStore();

  const [fullscreen, setFullscreen] = useState(false);
  const [newSubtask, setNewSubtask] = useState("");
  const [newResTitle, setNewResTitle] = useState("");
  const [newResUrl, setNewResUrl] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  const [aiLessonLoading, setAiLessonLoading] = useState(false);
  const [aiLessonText, setAiLessonText] = useState<string | null>(null);

  const topic = useMemo(
    () => data?.topics.find((t) => t.id === topicId) ?? null,
    [data, topicId]
  );

  if (!data) return null;

  if (!topic) {
    return (
      <Card className="p-6 space-y-3">
        <h1 className="text-lg font-bold">Topic not found</h1>
        <p className="text-xs text-muted">The requested topic ID ({topicId}) does not exist.</p>
        <Link href="/roadmap">
          <Button size="sm" variant="primary">
            Back to Roadmap
          </Button>
        </Link>
      </Card>
    );
  }

  const phase = data.phases.find((p) => p.id === topic.phaseId);
  const mod = data.modules.find((m) => m.id === topic.moduleId);
  const prereqTopics = topic.prerequisites
    .map((pid) => data.topics.find((t) => t.id === pid))
    .filter(Boolean);
  const unmetPrereqs = prereqTopics.filter((p) => p && p.status !== "Completed");

  const subtasksDone = topic.subtasks.filter((s) => s.completed).length;
  const subtaskPercent =
    topic.subtasks.length > 0 ? Math.round((subtasksDone / topic.subtasks.length) * 100) : 0;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(topic.id, newSubtask);
    setNewSubtask("");
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim() || !newResUrl.trim()) return;
    updateTopic(topic.id, {
      resourceLinks: [
        ...topic.resourceLinks,
        { id: generateId("lnk"), title: newResTitle.trim(), url: newResUrl.trim() },
      ],
    });
    setNewResTitle("");
    setNewResUrl("");
  };

  const handleAssessmentSubmit = () => {
    if (topic.assessmentQuestions.length === 0) return;
    let correct = 0;
    for (const q of topic.assessmentQuestions) {
      if (answers[q.id] === q.correctIndex) correct++;
    }
    const pct = Math.round((correct / topic.assessmentQuestions.length) * 100);
    submitAssessment(topic.id, pct);
    setAssessmentSubmitted(true);
  };

  const handleGenerateAiLesson = async () => {
    setAiLessonLoading(true);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_lesson",
          topicTitle: topic.title,
          topicDescription: topic.description,
          language: data.profile.preferredLanguage,
          provider: data.settings.aiProvider,
          ollamaModel: data.settings.ollamaModel,
        }),
      });
      const json = await res.json();
      setAiLessonText(json.reply ?? json.error ?? "No response received.");
    } catch {
      setAiLessonText(
        "AI Mentor request failed. Configure an optional AI provider in Settings or add your own personal lesson notes below."
      );
    } finally {
      setAiLessonLoading(false);
    }
  };

  const lesson = topic.lesson;

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 overflow-y-auto bg-background p-6 space-y-6"
          : "space-y-6"
      }
    >
      {/* Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link href="/roadmap" className="inline-flex items-center gap-1 hover:text-foreground">
              <ArrowLeft className="h-3.5 w-3.5" /> Roadmap
            </Link>
            <span>/</span>
            <span>{phase?.title}</span>
            <span>/</span>
            <span className="text-[#06B6D4]">{mod?.title}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{topic.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple">{topic.difficulty}</Badge>
            <Badge variant="cyan">{topic.priority} Priority</Badge>
            <Badge variant="muted">Est. {topic.estimatedMinutes}m</Badge>
            <Badge variant="muted">Logged {topic.actualMinutes}m</Badge>
            {topic.isExploratory && <Badge variant="warning">Exploratory Research</Badge>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Topic Status"
            value={topic.status}
            onChange={(e) => setTopicStatus(topic.id, e.target.value as TopicStatus)}
          >
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Needs Revision">Needs Revision</option>
            <option value="Paused">Paused</option>
            <option value="Skipped">Skipped</option>
          </Select>

          <Link href={`/timer?topicId=${topic.id}`}>
            <Button variant="outline" size="sm">
              <Play className="h-3.5 w-3.5" /> Focus Timer
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={() => updateTopic(topic.id, { bookmarked: !topic.bookmarked })}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${topic.bookmarked ? "text-[#F59E0B] fill-[#F59E0B]" : ""}`}
            />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setFullscreen((f) => !f)}
            aria-label="Toggle fullscreen reading mode"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Prerequisite Warning */}
      {unmetPrereqs.length > 0 && (
        <Card className="border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs flex flex-wrap items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0" />
          <span>
            <strong>Prerequisite notice:</strong> You can study out of order, but completing{" "}
            {unmetPrereqs.map((p, idx) => (
              <React.Fragment key={p!.id}>
                {idx > 0 && ", "}
                <Link href={`/topics/${p!.id}`} className="underline font-medium text-foreground">
                  {p!.title}
                </Link>
              </React.Fragment>
            ))}{" "}
            first is recommended.
          </span>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Lesson Column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Overview & Objectives */}
          <Card>
            <CardHeader>
              <CardTitle>What is it? & Why is it used?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  What is it?
                </h4>
                <p>{lesson?.whatIsIt ?? topic.description}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Why is it used? & Learning Objective
                </h4>
                <p>{lesson?.whyUsed ?? topic.learningObjective}</p>
              </div>
              {prereqTopics.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Prerequisites
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {prereqTopics.map((p) => (
                      <Link key={p!.id} href={`/topics/${p!.id}`}>
                        <Badge variant={p!.status === "Completed" ? "success" : "warning"}>
                          {p!.title} ({p!.status})
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {lesson ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Internal Working & Mathematical Formula</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed">{lesson.internalWorking}</p>
                  {lesson.mathFormula && (
                    <div className="rounded-xl border border-border bg-background/60 p-3">
                      <MarkdownRenderer content={lesson.mathFormula} />
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                      Step-by-Step Explanation
                    </h4>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm">
                      {lesson.stepByStep.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </CardContent>
              </Card>

              {lesson.mermaidDiagram && (
                <Card>
                  <CardHeader>
                    <CardTitle>Architecture Diagram</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MermaidDiagram chart={lesson.mermaidDiagram} />
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Python Implementation</CardTitle>
                </CardHeader>
                <CardContent>
                  <CodeBlock code={lesson.pythonImplementation} language="python" />
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Real-World Use Cases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc pl-4 space-y-1.5 text-xs text-foreground">
                      {lesson.realWorldUseCases.map((u, i) => (
                        <li key={i}>{u}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Common Mistakes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#FBBF24]">
                      {lesson.commonMistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Advantages & Limitations</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                  <div>
                    <div className="font-semibold text-[#22C55E] mb-1.5">Advantages</div>
                    <ul className="list-disc pl-4 space-y-1">
                      {lesson.advantagesAndLimitations.advantages.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-[#F59E0B] mb-1.5">Limitations</div>
                    <ul className="list-disc pl-4 space-y-1">
                      {lesson.advantagesAndLimitations.limitations.map((l, i) => (
                        <li key={i}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Interview Questions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {lesson.interviewQuestions.map((qa, i) => (
                    <details key={i} className="rounded-lg border border-border p-3">
                      <summary className="cursor-pointer text-sm font-medium">{qa.question}</summary>
                      <p className="mt-2 text-xs text-muted leading-relaxed">{qa.answer}</p>
                    </details>
                  ))}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Lesson Content & Study Guide</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleGenerateAiLesson}
                  disabled={aiLessonLoading}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {aiLessonLoading ? "Generating..." : "Optional AI Lesson"}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted">
                <p>
                  This topic includes structured learning objectives, practical assignment, self-assessment,
                  and a 10-step mastery checklist. Capture your personal derivations, architecture diagrams,
                  and code snippets in the Personal Notes section below—or connect an optional AI provider
                  in Settings to generate a tailored walkthrough on demand.
                </p>
                {aiLessonText && (
                  <div className="rounded-xl border border-[#8B5CF6]/30 bg-background/70 p-4 text-foreground">
                    <MarkdownRenderer content={aiLessonText} />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Practical Assignment */}
          <Card>
            <CardHeader>
              <CardTitle>Practical Assignment</CardTitle>
              <Button
                size="sm"
                variant={topic.exerciseCompleted ? "secondary" : "primary"}
                onClick={() =>
                  updateTopic(topic.id, { exerciseCompleted: !topic.exerciseCompleted })
                }
              >
                {topic.exerciseCompleted ? "Exercise Completed (+30 XP)" : "Mark Exercise Done"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">{lesson?.practicalAssignment ?? topic.practicalExercise}</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={topic.githubRepoUrl}
                  onChange={(e) => updateTopic(topic.id, { githubRepoUrl: e.target.value })}
                  placeholder="GitHub repository / solution link (https://github.com/...)"
                />
              </div>
            </CardContent>
          </Card>

          {/* Self Assessment */}
          {topic.assessmentQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Self-Assessment Check</CardTitle>
                {topic.assessmentScore !== null && (
                  <Badge variant="success">Best Score: {topic.assessmentScore}%</Badge>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {topic.assessmentQuestions.map((q, qi) => (
                  <div key={q.id} className="space-y-2">
                    <div className="text-sm font-medium">
                      {qi + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, oi) => (
                        <label
                          key={oi}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer ${
                            answers[q.id] === oi
                              ? "border-[#8B5CF6] bg-[#8B5CF6]/10"
                              : "border-border hover:bg-card-elevated"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === oi}
                            onChange={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                            className="accent-[#8B5CF6]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {assessmentSubmitted && (
                      <div className="text-xs text-[#06B6D4]">{q.explanation}</div>
                    )}
                  </div>
                ))}
                <Button size="sm" variant="primary" onClick={handleAssessmentSubmit}>
                  Submit Assessment
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Personal Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Notes (Auto-Saved Markdown + KaTeX)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={topic.notes}
                onChange={(e) => updateTopic(topic.id, { notes: e.target.value })}
                placeholder="Write Markdown notes, $$LaTeX$$ formulas, code snippets, or insights..."
                className="min-h-[140px] font-mono text-xs"
              />
              {topic.notes.trim() && (
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <MarkdownRenderer content={topic.notes} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Checklist, Confidence, Scheduling & Resources */}
        <div className="space-y-5">
          {/* 10-Step Completion Checklist */}
          <Card>
            <CardHeader>
              <CardTitle>Completion Checklist</CardTitle>
              <Badge variant="cyan">{subtaskPercent}%</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <ProgressBar value={subtaskPercent} color="cyan" />
              <div className="space-y-1.5">
                {topic.subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubtask(topic.id, sub.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-border/70 px-2.5 py-2 text-left text-xs hover:bg-card-elevated"
                  >
                    {sub.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-muted" />
                    )}
                    <span className={sub.completed ? "line-through text-muted" : "text-foreground"}>
                      {sub.title}
                    </span>
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddSubtask} className="flex gap-1.5 pt-1">
                <Input
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  placeholder="Add custom subtask..."
                  className="h-8 text-xs"
                />
                <Button type="submit" size="sm" variant="secondary">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Confidence & Dates */}
          <Card>
            <CardHeader>
              <CardTitle>Tracking & Confidence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <div className="mb-1.5 text-muted">Confidence Rating (1–5)</div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => updateTopic(topic.id, { confidenceRating: rating })}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        (topic.confidenceRating ?? 0) >= rating
                          ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#FBBF24]"
                          : "border-border text-muted hover:text-foreground"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-muted">Start Date</label>
                  <Input
                    type="date"
                    value={topic.startDate ?? ""}
                    onChange={(e) =>
                      updateTopic(topic.id, { startDate: e.target.value || null })
                    }
                    className="mt-1 h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="text-muted">Due Date</label>
                  <Input
                    type="date"
                    value={topic.dueDate ?? ""}
                    onChange={(e) =>
                      updateTopic(topic.id, { dueDate: e.target.value || null })
                    }
                    className="mt-1 h-8 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-muted">Revision Date</label>
                <Input
                  type="date"
                  value={topic.revisionDate ?? ""}
                  onChange={(e) => {
                    if (e.target.value) scheduleManualRevision(topic.id, e.target.value);
                  }}
                  className="mt-1 h-8 text-xs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Topic Resource Links */}
          <Card>
            <CardHeader>
              <CardTitle>Learning Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {topic.resourceLinks.length === 0 ? (
                <p className="text-xs text-muted">
                  Attach docs, videos, or GitHub repos specific to {topic.title}.
                </p>
              ) : (
                topic.resourceLinks.map((lnk) => (
                  <a
                    key={lnk.id}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs hover:bg-card-elevated"
                  >
                    <span className="truncate font-medium">{lnk.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" />
                  </a>
                ))
              )}

              <form onSubmit={handleAddResource} className="space-y-1.5 pt-2 border-t border-border">
                <Input
                  value={newResTitle}
                  onChange={(e) => setNewResTitle(e.target.value)}
                  placeholder="Resource title..."
                  className="h-8 text-xs"
                />
                <div className="flex gap-1.5">
                  <Input
                    type="url"
                    value={newResUrl}
                    onChange={(e) => setNewResUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-8 text-xs"
                  />
                  <Button type="submit" size="sm" variant="secondary">
                    Add
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
