"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  FolderKanban,
  NotebookPen,
  Play,
  RefreshCw,
  Sigma,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import {
  calculateDashboardMetrics,
  calculateDomainProficiency,
  calculateProjectProgress,
  generateLearningInsights,
} from "@/lib/calculations";
import { addDaysLocal, formatDuration, getGreeting, toLocalDateKey } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ProgressBar,
  Textarea,
} from "@/components/ui/primitives";
import { CircularProgress } from "@/components/dashboard/CircularProgress";
import { LearningHeatmap } from "@/components/dashboard/LearningHeatmap";

export default function DashboardPage() {
  const router = useRouter();
  const { data, setTopicStatus, upsertNote, generateSchedule } = useAppStore();
  const [quickNoteTitle, setQuickNoteTitle] = useState("");
  const [quickNoteBody, setQuickNoteBody] = useState("");
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  const todayKey = toLocalDateKey();
  const greeting = getGreeting();

  const computed = useMemo(() => {
    if (!data) return null;
    const metrics = calculateDashboardMetrics(data, todayKey);
    const insights = generateLearningInsights(data, todayKey);

    // Weekly study hours (last 7 days)
    const weeklyHours = Array.from({ length: 7 }, (_, i) => {
      const dk = addDaysLocal(todayKey, i - 6);
      const mins = data.studySessions
        .filter((s) => s.date === dk)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      return {
        day: dk.slice(5),
        hours: Math.round((mins / 60) * 100) / 100,
      };
    });

    // Monthly completion chart (across 12 roadmap phases)
    const monthlyProgress = data.phases
      .slice()
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .slice(0, 12)
      .map((ph) => {
        const active = data.topics.filter((t) => t.phaseId === ph.id && t.status !== "Skipped");
        const done = active.filter((t) => t.status === "Completed").length;
        return {
          month: `M${ph.monthNumber}`,
          completed: done,
          total: active.length,
        };
      });

    // Skill proficiency radar (6 macro pillars)
    const pillars = [
      { label: "Python & Math", phaseId: "phase-1" },
      { label: "ML & DL", phaseId: "phase-2" },
      { label: "LLMs", phaseId: "phase-4" },
      { label: "RAG", phaseId: "phase-6" },
      { label: "Agents & MCP", phaseId: "phase-7" },
      { label: "MLOps & Design", phaseId: "phase-11" },
    ];
    const radarRaw = pillars.map((p) => {
      const prof = calculateDomainProficiency(p.phaseId, data.topics, data.projects);
      return { domain: p.label, score: prof.score ?? 0, hasData: prof.score !== null };
    });
    const hasRadarData = radarRaw.some((r) => r.hasData);

    // Recommended next topic (in progress first, then first not started with prerequisites met)
    const completedIds = new Set(
      data.topics.filter((t) => t.status === "Completed").map((t) => t.id)
    );
    const inProgress = data.topics.find((t) => t.status === "In Progress");
    const readyNotStarted = data.topics.find(
      (t) =>
        t.status === "Not Started" &&
        t.prerequisites.every((pid) => completedIds.has(pid))
    );
    const recommendedNext =
      inProgress ??
      readyNotStarted ??
      data.topics.find((t) => t.status !== "Completed" && t.status !== "Skipped") ??
      null;

    // Today's checklist: scheduled today OR in progress OR first 5 upcoming topics
    const todayPlanTopicIds = new Set(
      data.dailyPlans
        .filter((p) => p.date === todayKey && p.topicId)
        .map((p) => p.topicId as string)
    );
    const todayChecklist =
      todayPlanTopicIds.size > 0
        ? data.topics.filter((t) => todayPlanTopicIds.has(t.id))
        : data.topics
            .filter((t) => t.status === "In Progress" || t.status === "Not Started")
            .slice(0, 5);

    // Current project
    const currentProject =
      data.projects.find((p) => p.status !== "Completed" && p.status !== "Idea") ??
      data.projects.find((p) => p.phaseId === metrics.currentPhase?.id) ??
      data.projects[0];

    // Upcoming deadlines (topics with dueDate or project deadlines)
    const upcomingDeadlines = [
      ...data.topics
        .filter((t) => t.dueDate && t.status !== "Completed" && t.status !== "Skipped")
        .map((t) => ({ id: t.id, title: t.title, date: t.dueDate!, href: `/topics/${t.id}` })),
      ...data.projects
        .filter((p) => p.deadline && p.status !== "Completed")
        .map((p) => ({ id: p.id, title: p.title, date: p.deadline!, href: `/projects?selected=${p.id}` })),
    ]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);

    // Daily math challenge (rotates deterministically by day of year)
    const dayIndex =
      Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000) % Math.max(1, data.formulas.length);
    const dailyMath = data.formulas[dayIndex] ?? data.formulas[0];

    return {
      metrics,
      insights,
      weeklyHours,
      monthlyProgress,
      radarRaw,
      hasRadarData,
      recommendedNext,
      todayChecklist,
      currentProject,
      upcomingDeadlines,
      dailyMath,
    };
  }, [data, todayKey]);

  if (!data || !computed) return null;
  const {
    metrics,
    insights,
    weeklyHours,
    monthlyProgress,
    radarRaw,
    hasRadarData,
    recommendedNext,
    todayChecklist,
    currentProject,
    upcomingDeadlines,
    dailyMath,
  } = computed;

  const handleQuickNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteBody.trim() && !quickNoteTitle.trim()) return;
    upsertNote({
      title: quickNoteTitle.trim() || `Quick Note (${todayKey})`,
      content: quickNoteBody.trim(),
      folder: "Quick Notes",
      tags: ["Quick"],
    });
    setQuickNoteTitle("");
    setQuickNoteBody("");
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Continue Learning Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-gradient-to-br from-card via-card to-[#8B5CF6]/10 p-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple">
              <Sparkles className="h-3 w-3" />
              Lv.{metrics.currentLevel.level} · {metrics.currentLevel.title}
            </Badge>
            <Badge
              variant={
                metrics.scheduleStatus === "Behind Schedule"
                  ? "warning"
                  : metrics.scheduleStatus === "Ahead"
                    ? "success"
                    : "cyan"
              }
            >
              {metrics.scheduleStatus}
            </Badge>
            <span className="text-xs text-muted">
              {metrics.remainingDays} days remaining · Target {data.profile.targetCompletionDate}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {greeting}, {data.profile.name.split(" ")[0]}!
          </h1>
          <p className="text-sm text-muted">
            Let&apos;s build your AI engineering skills today. Target:{" "}
            <span className="text-foreground font-medium">{data.profile.targetRole}</span> (
            {data.profile.specialization})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {data.dailyPlans.length === 0 && (
            <Button
              variant="outline"
              onClick={() => generateSchedule()}
              title="Auto-distribute 365-day learning schedule"
            >
              <CalendarClock className="h-4 w-4" />
              Generate 365-Day Plan
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() =>
              router.push(recommendedNext ? `/topics/${recommendedNext.id}` : "/roadmap")
            }
          >
            <Play className="h-4 w-4" />
            Continue Learning
          </Button>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Topics Completed</div>
          <div className="mt-1 text-xl font-bold text-foreground">
            {metrics.completedTopics}
            <span className="text-xs font-normal text-muted">/{metrics.totalActiveTopics}</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">{metrics.remainingTopics} remaining</div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Learning Streak</div>
          <div className="mt-1 flex items-center gap-1.5 text-xl font-bold text-[#F59E0B]">
            <Flame className="h-5 w-5" />
            {metrics.currentStreak}d
          </div>
          <div className="mt-1 text-[11px] text-muted">Longest: {metrics.longestStreak} days</div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Study Hours</div>
          <div className="mt-1 text-xl font-bold text-[#06B6D4]">
            {(metrics.totalStudyMinutes / 60).toFixed(1)}h
          </div>
          <div className="mt-1 text-[11px] text-muted">
            Today: {formatDuration(metrics.todayStudyMinutes)}
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Projects Done</div>
          <div className="mt-1 text-xl font-bold text-[#22C55E]">
            {metrics.completedProjects}
            <span className="text-xs font-normal text-muted">/{data.projects.length}</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">12-month portfolio</div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Earned XP</div>
          <div className="mt-1 text-xl font-bold text-[#8B5CF6]">{metrics.totalXp}</div>
          <div className="mt-1 text-[11px] text-muted">
            {metrics.nextLevelXp ? `Next Lv at ${metrics.nextLevelXp} XP` : "Max Level"}
          </div>
        </Card>

        <Card className="p-3.5">
          <div className="text-[11px] text-muted">Revisions & ETA</div>
          <div className="mt-1 text-xl font-bold text-foreground">
            {metrics.upcomingRevisionsCount + metrics.overdueRevisionsCount}
            <span className="ml-1 text-xs font-normal text-muted">due</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">ETA: {metrics.estimatedCompletionDate}</div>
        </Card>
      </div>

      {/* Row 1: Widget 1 (Circular Progress), Widget 2 (Current Phase), Widget 15 (Daily Goal), Widget 13 (Recommended Next) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Overall Circular Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Roadmap</CardTitle>
            <Badge variant="purple">{metrics.overallProgressPercent}%</Badge>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3 pt-2">
            <CircularProgress
              value={metrics.overallProgressPercent}
              sublabel="Completed"
            />
            <div className="w-full flex justify-between text-xs text-muted border-t border-border pt-2">
              <span>Active: {metrics.totalActiveTopics}</span>
              <span>Skipped: {metrics.skippedTopics}</span>
            </div>
          </CardContent>
        </Card>

        {/* 2. Current Phase Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Current Phase</CardTitle>
            <Badge variant="cyan">Month {metrics.currentPhase?.monthNumber ?? 1}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm font-semibold text-foreground line-clamp-2">
              {metrics.currentPhase?.title ?? "Month 1"}
            </div>
            <p className="text-xs text-muted line-clamp-2">
              {metrics.currentPhase?.description}
            </p>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted">Phase completion</span>
                <span className="font-semibold text-foreground">{metrics.currentPhaseProgress}%</span>
              </div>
              <ProgressBar value={metrics.currentPhaseProgress} color="cyan" />
            </div>
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8B5CF6] hover:underline"
            >
              View full roadmap <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        {/* 15. Daily Learning Goal Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Learning Goal</CardTitle>
            <Target className="h-4 w-4 text-[#22C55E]" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-foreground">
                {formatDuration(metrics.todayStudyMinutes)}
              </span>
              <span className="text-xs text-muted">
                / {formatDuration(data.profile.dailyTargetMinutes)} target
              </span>
            </div>
            <ProgressBar value={metrics.dailyGoalPercent} color="success" />
            <p className="text-xs text-muted">
              {metrics.dailyGoalPercent >= 100
                ? "Daily goal achieved! +25 XP earned."
                : `${formatDuration(
                    Math.max(0, data.profile.dailyTargetMinutes - metrics.todayStudyMinutes)
                  )} left for today's target.`}
            </p>
            <Link href="/timer">
              <Button size="sm" variant="outline" className="w-full mt-1">
                <Clock className="h-3.5 w-3.5" /> Start Focus Session
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* 13. Recommended Next Topic */}
        <Card>
          <CardHeader>
            <CardTitle>Recommended Next</CardTitle>
            <Badge variant="purple">Next Up</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendedNext ? (
              <>
                <div className="text-sm font-semibold text-foreground line-clamp-2">
                  {recommendedNext.title}
                </div>
                <p className="text-xs text-muted line-clamp-2">{recommendedNext.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="muted">{recommendedNext.difficulty}</Badge>
                  <Badge variant="muted">{recommendedNext.estimatedMinutes}m</Badge>
                  <Badge variant="cyan">{recommendedNext.status}</Badge>
                </div>
                <Link href={`/topics/${recommendedNext.id}`}>
                  <Button size="sm" variant="primary" className="w-full mt-1">
                    Open Lesson & Subtasks <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            ) : (
              <p className="text-xs text-muted">All active topics completed!</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Personalized Insights Banner (Data-Driven) */}
      <Card className="border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-3.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#A78BFA]">
            <TrendingUp className="h-4 w-4" /> Personalized Insights:
          </span>
          {insights.map((ins, i) => (
            <span key={i} className="rounded-md border border-border bg-card px-2.5 py-1 text-foreground">
              {ins}
            </span>
          ))}
        </div>
      </Card>

      {/* Row 2: Widget 5 (365-Day Heatmap) */}
      <Card>
        <CardHeader>
          <CardTitle>365-Day Learning Consistency Heatmap</CardTitle>
          <span className="text-xs text-muted">Calculated from logged study sessions & completions</span>
        </CardHeader>
        <CardContent>
          <LearningHeatmap />
        </CardContent>
      </Card>

      {/* Row 3: Charts — Widget 6 (Weekly Study), Widget 7 (Monthly Completion), Widget 8 (Skill Proficiency Radar) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Study Hours</CardTitle>
            <span className="text-xs text-muted">Last 7 days</span>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHours}>
                <XAxis dataKey="day" stroke="#A1A1AA" fontSize={11} />
                <YAxis stroke="#A1A1AA" fontSize={11} unit="h" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#131316",
                    borderColor: "#27272A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="hours" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Phase Completion</CardTitle>
            <span className="text-xs text-muted">Completed topics / phase</span>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyProgress}>
                <XAxis dataKey="month" stroke="#A1A1AA" fontSize={11} />
                <YAxis stroke="#A1A1AA" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#131316",
                    borderColor: "#27272A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skill Proficiency Radar</CardTitle>
            <span className="text-xs text-muted">Progress + Assessments + Confidence</span>
          </CardHeader>
          <CardContent className="h-56 flex items-center justify-center">
            {!hasRadarData ? (
              <div className="text-center space-y-1.5 px-4">
                <Award className="h-7 w-7 mx-auto text-muted" />
                <div className="text-sm font-medium text-foreground">Insufficient data</div>
                <p className="text-xs text-muted">
                  Complete topics, exercises, or self-assessments to unlock measured skill proficiency across domains.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarRaw}>
                  <PolarGrid stroke="#27272A" />
                  <PolarAngleAxis dataKey="domain" tick={{ fill: "#A1A1AA", fontSize: 10 }} />
                  <Radar
                    dataKey="score"
                    stroke="#8B5CF6"
                    fill="#8B5CF6"
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Widget 3 (Today's Checklist), Widget 11 (Current Project), Widget 12 (Daily Math), Widget 14 (Quick Note) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* 3. Today's Learning Checklist */}
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Learning Checklist</CardTitle>
            <Link href="/today" className="text-xs text-[#8B5CF6] hover:underline">
              Open Today&apos;s Plan
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {todayChecklist.map((topic) => {
              const done = topic.status === "Completed";
              return (
                <div
                  key={topic.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/50 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setTopicStatus(topic.id, done ? "In Progress" : "Completed")}
                      aria-label={`Toggle ${topic.title}`}
                      className="shrink-0 text-muted hover:text-[#22C55E]"
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>
                    <Link
                      href={`/topics/${topic.id}`}
                      className={`truncate text-sm font-medium hover:text-[#8B5CF6] ${
                        done ? "line-through text-muted" : "text-foreground"
                      }`}
                    >
                      {topic.title}
                    </Link>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">{topic.estimatedMinutes}m</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* 11. Current Project Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Current Project Progress</CardTitle>
            <Link href="/projects" className="text-xs text-[#06B6D4] hover:underline">
              All 12 Projects
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentProject && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FolderKanban className="h-4 w-4 shrink-0 text-[#06B6D4]" />
                    <span className="truncate text-sm font-semibold">{currentProject.title}</span>
                  </div>
                  <Badge variant="cyan">{currentProject.status}</Badge>
                </div>
                <p className="text-xs text-muted line-clamp-2">
                  {currentProject.problemStatement}
                </p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted">Milestones</span>
                    <span className="font-medium">
                      {calculateProjectProgress(currentProject)}%
                    </span>
                  </div>
                  <ProgressBar value={calculateProjectProgress(currentProject)} color="cyan" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentProject.techStack.slice(0, 4).map((tech) => (
                    <Badge key={tech} variant="muted">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 12. Daily Mathematics Challenge */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sigma className="h-4 w-4 text-[#8B5CF6]" />
              Daily AI Math Challenge
            </CardTitle>
            <Link href="/math" className="text-xs text-[#8B5CF6] hover:underline">
              Open Math Lab
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {dailyMath && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{dailyMath.title}</span>
                  <Badge variant="purple">{dailyMath.category}</Badge>
                </div>
                <p className="text-xs text-muted">{dailyMath.practiceQuestion}</p>
                <Link href={`/math?formula=${dailyMath.id}`}>
                  <Button size="sm" variant="outline">
                    Solve & Launch Interactive Calculator
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        {/* 14. Quick Note Entry */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-[#06B6D4]" />
              Quick Note Entry
            </CardTitle>
            <Link href="/notes" className="text-xs text-[#06B6D4] hover:underline">
              All Notes ({data.notes.length})
            </Link>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleQuickNote} className="space-y-2.5">
              <input
                value={quickNoteTitle}
                onChange={(e) => setQuickNoteTitle(e.target.value)}
                placeholder="Note title (optional)..."
                className="h-8 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
              />
              <Textarea
                value={quickNoteBody}
                onChange={(e) => setQuickNoteBody(e.target.value)}
                placeholder="Capture an AI insight, formula, or debugging lesson..."
                className="min-h-[68px] text-xs"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-success">
                  {noteSavedToast ? "Saved to Knowledge Base!" : ""}
                </span>
                <Button type="submit" size="sm" variant="primary">
                  Save Note
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Widget 9 (Upcoming Deadlines) & Widget 10 (Recent Learning Activity) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#F59E0B]" />
              Upcoming Deadlines & Revisions
            </CardTitle>
            <Link href="/revision" className="text-xs text-[#F59E0B] hover:underline">
              Revision Queue
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingDeadlines.length === 0 && metrics.overdueRevisionsCount + metrics.upcomingRevisionsCount === 0 ? (
              <p className="text-xs text-muted py-3">
                No upcoming task deadlines or revisions due yet. Set due dates on tasks or complete topics to schedule spaced repetition.
              </p>
            ) : (
              <>
                {upcomingDeadlines.map((d) => (
                  <Link
                    key={d.id}
                    href={d.href}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs hover:bg-card-elevated"
                  >
                    <span className="font-medium truncate">{d.title}</span>
                    <span className="font-mono text-muted shrink-0">{d.date}</span>
                  </Link>
                ))}
                {(metrics.overdueRevisionsCount > 0 || metrics.upcomingRevisionsCount > 0) && (
                  <Link
                    href="/revision"
                    className="flex items-center justify-between rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#FBBF24]">
                      <RefreshCw className="h-3.5 w-3.5" />
                      {metrics.overdueRevisionsCount} overdue · {metrics.upcomingRevisionsCount} upcoming revisions
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#FBBF24]" />
                  </Link>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#8B5CF6]" />
              Recent Learning Activity
            </CardTitle>
            <Link href="/analytics" className="text-xs text-[#8B5CF6] hover:underline">
              Analytics
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.activityLogs.length === 0 ? (
              <p className="text-xs text-muted py-3">
                No learning activity recorded yet. Complete a topic, run the Focus Timer, or solve an assessment to see live history here.
              </p>
            ) : (
              data.activityLogs.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/70 px-3 py-2 text-xs"
                >
                  <span className="truncate text-foreground">{act.description}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
