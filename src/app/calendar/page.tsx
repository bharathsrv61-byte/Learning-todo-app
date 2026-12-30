"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { toLocalDateKey } from "@/lib/utils";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Palmtree,
  RefreshCw,
} from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export default function LearningCalendarPage() {
  const { data, generateSchedule, rescheduleOverdue, updateSettings } = useAppStore();
  const todayKey = toLocalDateKey();
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInGrid = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(toLocalDateKey(new Date(year, month, d)));
    }
    return cells;
  }, [year, month]);

  if (!data) return null;

  const holidaySet = new Set(data.settings.holidays);
  const topicMap = new Map(data.topics.map((t) => [t.id, t]));

  const selectedPlans = data.dailyPlans.filter((p) => p.date === selectedDate);
  const selectedSessions = data.studySessions.filter((s) => s.date === selectedDate);
  const selectedRevisions = data.revisions.filter((r) => r.nextReviewDate === selectedDate);

  const toggleHoliday = (dateKey: string) => {
    const next = holidaySet.has(dateKey)
      ? data.settings.holidays.filter((h) => h !== dateKey)
      : [...data.settings.holidays, dateKey];
    updateSettings({ holidays: next });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Learning Calendar</h1>
          <p className="text-xs text-muted">
            365-day automated planner · Click any date to inspect slots, sessions, or mark a holiday
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={rescheduleOverdue}>
            <RefreshCw className="h-3.5 w-3.5" /> Reschedule Overdue
          </Button>
          <Button size="sm" variant="primary" onClick={() => generateSchedule()}>
            <CalendarClock className="h-3.5 w-3.5" /> Auto-Schedule 365 Days
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Month Grid */}
        <Card className="lg:col-span-2 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">
              {viewDate.toLocaleString("en-US", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="outline"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const d = new Date();
                  setViewDate(new Date(d.getFullYear(), d.getMonth(), 1));
                  setSelectedDate(todayKey);
                }}
              >
                Today
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {daysInGrid.map((dk, i) => {
              if (!dk) return <div key={`empty-${i}`} className="h-16 sm:h-20" />;
              const plansCount = data.dailyPlans.filter((p) => p.date === dk).length;
              const mins = data.studySessions
                .filter((s) => s.date === dk)
                .reduce((sum, s) => sum + s.durationMinutes, 0);
              const isSelected = dk === selectedDate;
              const isToday = dk === todayKey;
              const isHoliday = holidaySet.has(dk);

              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => setSelectedDate(dk)}
                  className={`flex h-16 sm:h-20 flex-col items-start justify-between rounded-lg border p-1.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#8B5CF6] bg-[#8B5CF6]/15"
                      : isToday
                        ? "border-[#06B6D4] bg-[#06B6D4]/10"
                        : "border-border bg-background/50 hover:bg-card-elevated"
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium">
                    <span>{Number(dk.slice(8, 10))}</span>
                    {isHoliday && <Palmtree className="h-3 w-3 text-[#F59E0B]" />}
                  </div>
                  <div className="w-full space-y-0.5 text-[10px]">
                    {plansCount > 0 && (
                      <div className="truncate rounded bg-[#8B5CF6]/20 px-1 text-[#A78BFA]">
                        {plansCount} slots
                      </div>
                    )}
                    {mins > 0 && (
                      <div className="truncate rounded bg-[#22C55E]/20 px-1 text-[#4ADE80]">
                        {mins}m
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Day Inspector */}
        <Card>
          <CardHeader>
            <CardTitle className="font-mono text-sm">{selectedDate}</CardTitle>
            <Button
              size="sm"
              variant={holidaySet.has(selectedDate) ? "secondary" : "outline"}
              onClick={() => toggleHoliday(selectedDate)}
            >
              <Palmtree className="h-3.5 w-3.5" />
              {holidaySet.has(selectedDate) ? "Holiday" : "Mark Holiday"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-muted uppercase tracking-wider">
                Scheduled Plans ({selectedPlans.length})
              </div>
              {selectedPlans.length === 0 ? (
                <p className="text-muted">No scheduled blocks on this day.</p>
              ) : (
                selectedPlans.map((p) => {
                  const topic = p.topicId ? topicMap.get(p.topicId) : null;
                  return (
                    <div key={p.id} className="rounded-lg border border-border p-2.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[#06B6D4]">
                          {p.startTime}-{p.endTime}
                        </span>
                        <Badge variant="muted">{p.status}</Badge>
                      </div>
                      {topic ? (
                        <Link
                          href={`/topics/${topic.id}`}
                          className="block font-medium text-foreground hover:text-[#8B5CF6]"
                        >
                          {topic.title}
                        </Link>
                      ) : (
                        <div className="font-medium">{p.slotLabel}</div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="font-semibold text-muted uppercase tracking-wider">
                Logged Study Sessions ({selectedSessions.length})
              </div>
              {selectedSessions.length === 0 ? (
                <p className="text-muted">No study sessions logged on this date.</p>
              ) : (
                selectedSessions.map((s) => (
                  <div key={s.id} className="flex justify-between rounded-lg border border-border px-2.5 py-1.5">
                    <span className="truncate">{s.topicTitle || s.mode}</span>
                    <span className="font-mono text-[#22C55E]">{s.durationMinutes}m</span>
                  </div>
                ))
              )}
            </div>

            {selectedRevisions.length > 0 && (
              <div className="space-y-1.5 border-t border-border pt-3">
                <div className="font-semibold text-[#F59E0B] uppercase tracking-wider">
                  Revisions Due ({selectedRevisions.length})
                </div>
                {selectedRevisions.map((r) => (
                  <Link
                    key={r.id}
                    href={`/topics/${r.topicId}`}
                    className="block rounded border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-1.5"
                  >
                    {topicMap.get(r.topicId)?.title ?? r.topicId}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
