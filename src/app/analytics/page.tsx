"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import {
  calculateDashboardMetrics,
  calculateDomainProficiency,
  calculatePhaseProgress,
  calculateProjectProgress,
  generateLearningInsights,
} from "@/lib/calculations";
import { addDaysLocal, formatDuration, toLocalDateKey } from "@/lib/utils";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";

type DateRangePreset = "today" | "7d" | "30d" | "90d" | "year" | "custom";

const COLORS = ["#8B5CF6", "#06B6D4", "#22C55E", "#F59E0B"];

export default function AnalyticsPage() {
  const data = useAppStore((s) => s.data);
  const todayKey = toLocalDateKey();
  const [preset, setPreset] = useState<DateRangePreset>("30d");
  const [customStart, setCustomStart] = useState(() => addDaysLocal(todayKey, -30));
  const [customEnd, setCustomEnd] = useState(todayKey);

  const { startKey, endKey } = useMemo(() => {
    if (preset === "today") return { startKey: todayKey, endKey: todayKey };
    if (preset === "7d") return { startKey: addDaysLocal(todayKey, -6), endKey: todayKey };
    if (preset === "30d") return { startKey: addDaysLocal(todayKey, -29), endKey: todayKey };
    if (preset === "90d") return { startKey: addDaysLocal(todayKey, -89), endKey: todayKey };
    if (preset === "year") return { startKey: addDaysLocal(todayKey, -364), endKey: todayKey };
    return { startKey: customStart, endKey: customEnd };
  }, [preset, todayKey, customStart, customEnd]);

  const analytics = useMemo(() => {
    if (!data) return null;
    const metrics = calculateDashboardMetrics(data, todayKey);
    const insights = generateLearningInsights(data, todayKey);

    const sessionsInRange = data.studySessions.filter(
      (s) => s.date >= startKey && s.date <= endKey
    );

    // Daily study hours trend
    const dailyMap = new Map<string, number>();
    sessionsInRange.forEach((s) => {
      dailyMap.set(s.date, (dailyMap.get(s.date) ?? 0) + s.durationMinutes);
    });
    const dailyTrend = Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, mins]) => ({
        date: date.slice(5),
        actualHours: Math.round((mins / 60) * 100) / 100,
        plannedHours: Math.round((data.profile.dailyTargetMinutes / 60) * 100) / 100,
      }));

    // Phase-wise completion
    const phaseBars = data.phases
      .slice()
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((p) => {
        const pp = calculatePhaseProgress(p.id, data.topics);
        const prof = calculateDomainProficiency(p.id, data.topics, data.projects);
        return {
          name: `M${p.monthNumber}`,
          completion: pp.percent,
          proficiency: prof.score ?? 0,
        };
      });

    // Difficulty distribution
    const difficultyCounts = ["Beginner", "Intermediate", "Advanced", "Exploratory"].map(
      (diff) => ({
        name: diff,
        value: data.topics.filter((t) => t.difficulty === diff).length,
      })
    );

    // Project progress
    const projectBars = data.projects.map((p) => ({
      name: `P${p.monthNumber}`,
      progress: calculateProjectProgress(p),
    }));

    // Strong & weak topics
    const strongTopics = data.topics
      .filter((t) => (t.confidenceRating ?? 0) >= 4 || (t.assessmentScore ?? 0) >= 80)
      .slice(0, 5);
    const weakTopics = data.topics
      .filter(
        (t) =>
          t.status === "Needs Revision" ||
          (t.confidenceRating !== null && t.confidenceRating <= 2) ||
          (t.assessmentScore !== null && t.assessmentScore < 60)
      )
      .slice(0, 5);

    const remainingEstimatedMinutes = data.topics
      .filter((t) => t.status !== "Completed" && t.status !== "Skipped")
      .reduce((sum, t) => sum + Math.max(15, t.estimatedMinutes - t.actualMinutes), 0);

    const totalActualMinutesRange = sessionsInRange.reduce((s, x) => s + x.durationMinutes, 0);

    return {
      metrics,
      insights,
      dailyTrend,
      phaseBars,
      difficultyCounts,
      projectBars,
      strongTopics,
      weakTopics,
      remainingEstimatedMinutes,
      totalActualMinutesRange,
    };
  }, [data, startKey, endKey, todayKey]);

  if (!data || !analytics) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Advanced Learning Analytics</h1>
          <p className="text-xs text-muted">
            Real-time metrics computed strictly from your tracked sessions, completions & assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={preset} onChange={(e) => setPreset(e.target.value as DateRangePreset)}>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="year">Entire year</option>
            <option value="custom">Custom range</option>
          </Select>

          {preset === "custom" && (
            <>
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-36 text-xs"
              />
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-36 text-xs"
              />
            </>
          )}
        </div>
      </div>

      {/* Personalized Insights */}
      <Card className="p-4 space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
          Data-Driven Learning Insights
        </div>
        <div className="flex flex-wrap gap-2">
          {analytics.insights.map((ins, i) => (
            <Badge key={i} variant="purple">
              {ins}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-muted">Study Time (Selected Range)</div>
          <div className="mt-1 text-2xl font-bold text-[#06B6D4]">
            {formatDuration(analytics.totalActualMinutesRange)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted">Est. Remaining Syllabus</div>
          <div className="mt-1 text-2xl font-bold text-foreground">
            {Math.round(analytics.remainingEstimatedMinutes / 60)}h
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted">Expected Completion</div>
          <div className="mt-1 text-xl font-bold text-[#8B5CF6]">
            {analytics.metrics.estimatedCompletionDate}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted">Daily Pace Required</div>
          <div className="mt-1 text-2xl font-bold text-[#22C55E]">
            {analytics.metrics.requiredMinutesPerDayToFinish}m/day
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Planned vs Actual Study Hours</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {analytics.dailyTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted">
                Log study sessions via Focus Timer to compare planned vs actual hours.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.dailyTrend}>
                  <XAxis dataKey="date" stroke="#A1A1AA" fontSize={11} />
                  <YAxis stroke="#A1A1AA" fontSize={11} unit="h" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#131316",
                      borderColor: "#27272A",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Line type="monotone" dataKey="actualHours" stroke="#06B6D4" strokeWidth={2} />
                  <Line type="monotone" dataKey="plannedHours" stroke="#8B5CF6" strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Phase Completion & Proficiency (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.phaseBars}>
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={11} />
                <YAxis stroke="#A1A1AA" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#131316",
                    borderColor: "#27272A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completion" name="Completion %" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="proficiency" name="Proficiency %" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Topic Difficulty Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.difficultyCounts}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {analytics.difficultyCounts.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>12-Month Project Milestones (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.projectBars}>
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={11} />
                <YAxis stroke="#A1A1AA" fontSize={11} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="progress" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Strong vs Weak Topics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Strong Topics (High Confidence / Assessment)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {analytics.strongTopics.length === 0 ? (
              <p className="text-muted">Rate topic confidence & complete assessments to populate.</p>
            ) : (
              analytics.strongTopics.map((t) => (
                <div key={t.id} className="flex justify-between border-b border-border/50 pb-1.5">
                  <span>{t.title}</span>
                  <Badge variant="success">
                    Conf {t.confidenceRating ?? "-"}/5 · {t.assessmentScore ?? "-"}%
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs Attention (Weak / Revision)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {analytics.weakTopics.length === 0 ? (
              <p className="text-muted">No weak topics flagged right now.</p>
            ) : (
              analytics.weakTopics.map((t) => (
                <div key={t.id} className="flex justify-between border-b border-border/50 pb-1.5">
                  <span>{t.title}</span>
                  <Badge variant="warning">{t.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
