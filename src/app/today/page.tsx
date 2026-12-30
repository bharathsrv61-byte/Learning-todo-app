"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { getDayTheme } from "@/lib/planner";
import { formatDuration, toLocalDateKey } from "@/lib/utils";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Play,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui/primitives";

export default function TodayPage() {
  const { data, generateSchedule, rescheduleOverdue, setTopicStatus, updatePlanItemStatus } =
    useAppStore();
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const todayKey = toLocalDateKey();
  const dayTheme = getDayTheme(todayKey);

  const { todayPlans, overduePlans, todaySessions } = useMemo(() => {
    if (!data) return { todayPlans: [], overduePlans: [], todaySessions: [] };
    return {
      todayPlans: data.dailyPlans.filter((p) => p.date === todayKey),
      overduePlans: data.dailyPlans.filter(
        (p) => p.date < todayKey && (p.status === "Scheduled" || p.status === "Overdue")
      ),
      todaySessions: data.studySessions.filter((s) => s.date === todayKey),
    };
  }, [data, todayKey]);

  if (!data) return null;

  const topicMap = new Map(data.topics.map((t) => [t.id, t]));
  const todayMinutes = todaySessions.reduce((s, x) => s + x.durationMinutes, 0);

  const handleGenerate = () => {
    const res = generateSchedule();
    if (res.extraMinutesNeeded > 0) {
      setPlanNotice(
        `Syllabus exceeds your 365-day window by ${formatDuration(
          res.extraMinutesNeeded
        )}. Extended schedule added (+${res.recommendedExtendedDays} days).`
      );
    } else {
      setPlanNotice("Smart 365-day schedule generated across your daily study slots.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Today&apos;s Learning Plan</h1>
            <Badge variant="purple">{dayTheme}</Badge>
          </div>
          <p className="text-xs text-muted">
            {todayKey} · Timezone: {data.profile.timezone} · Logged today:{" "}
            {formatDuration(todayMinutes)} / {formatDuration(data.profile.dailyTargetMinutes)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {overduePlans.length > 0 && (
            <Button size="sm" variant="outline" onClick={rescheduleOverdue}>
              <RefreshCw className="h-3.5 w-3.5" /> Reschedule Overdue ({overduePlans.length})
            </Button>
          )}
          <Button size="sm" variant="primary" onClick={handleGenerate}>
            <CalendarClock className="h-3.5 w-3.5" />
            {data.dailyPlans.length > 0 ? "Rebalance 365-Day Plan" : "Generate 365-Day Plan"}
          </Button>
        </div>
      </div>

      {planNotice && (
        <Card className="border-[#06B6D4]/30 bg-[#06B6D4]/10 p-3 text-xs text-foreground">
          {planNotice}
        </Card>
      )}

      {overduePlans.length > 0 && (
        <Card className="border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0" />
            <span>
              You have <strong>{overduePlans.length}</strong> missed study slots from earlier dates.
              Reschedule them smoothly across upcoming days without overloading tomorrow.
            </span>
          </div>
          <Button size="sm" variant="secondary" onClick={rescheduleOverdue}>
            Auto-Reschedule
          </Button>
        </Card>
      )}

      {/* Daily Time Slots */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold">Scheduled Study Blocks ({todayKey})</h2>
          {todayPlans.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="h-5 w-5" />}
              title="No automated schedule generated yet"
              description="Click 'Generate 365-Day Plan' to distribute all 412 AI topics across your configured daily time slots."
              action={
                <Button size="sm" variant="primary" onClick={handleGenerate}>
                  Generate 365-Day Plan
                </Button>
              }
            />
          ) : (
            todayPlans.map((plan) => {
              const topic = plan.topicId ? topicMap.get(plan.topicId) : null;
              const isCompleted =
                plan.status === "Completed" || topic?.status === "Completed";
              return (
                <Card key={plan.id} className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        updatePlanItemStatus(plan.id, isCompleted ? "Scheduled" : "Completed");
                        if (topic && !isCompleted) setTopicStatus(topic.id, "Completed");
                      }}
                      className="mt-0.5 text-muted hover:text-[#22C55E]"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#06B6D4]">
                          {plan.startTime} - {plan.endTime}
                        </span>
                        <Badge variant="muted">{plan.slotLabel}</Badge>
                        <Badge variant={isCompleted ? "success" : "purple"}>
                          {isCompleted ? "Completed" : plan.status}
                        </Badge>
                      </div>
                      {topic ? (
                        <Link
                          href={`/topics/${topic.id}`}
                          className="mt-1 block text-sm font-semibold text-foreground hover:text-[#8B5CF6]"
                        >
                          {topic.title}
                        </Link>
                      ) : (
                        <div className="mt-1 text-sm font-medium text-foreground">
                          {plan.slotLabel}
                        </div>
                      )}
                      {topic && (
                        <p className="text-xs text-muted line-clamp-1">{topic.learningObjective}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted">{plan.plannedMinutes}m</span>
                    {topic && (
                      <Link href={`/timer?topicId=${topic.id}`}>
                        <Button size="sm" variant="outline">
                          <Play className="h-3.5 w-3.5" /> Focus
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Default Daily Routine Card */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#8B5CF6]" />
                Configured Daily Slots
              </CardTitle>
              <Link href="/settings" className="text-xs text-[#8B5CF6] hover:underline">
                Customize
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.settings.studySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-medium text-foreground">{slot.label}</div>
                    <div className="text-muted font-mono">
                      {slot.startTime} – {slot.endTime}
                    </div>
                  </div>
                  <Badge variant="cyan">{slot.focusArea}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                Weekly Focus Cadence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs">
              {[
                ["Monday", "New concepts"],
                ["Tuesday", "Implementation"],
                ["Wednesday", "Advanced concepts"],
                ["Thursday", "Real-world integration"],
                ["Friday", "Testing and optimization"],
                ["Saturday", "Project development"],
                ["Sunday", "Revision and research papers"],
              ].map(([day, theme]) => (
                <div key={day} className="flex justify-between py-1 border-b border-border/40 last:border-0">
                  <span className="text-muted">{day}</span>
                  <span className="font-medium text-foreground">{theme}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
