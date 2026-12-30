"use client";

import React, { useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { addDaysLocal, formatDuration, toLocalDateKey } from "@/lib/utils";
import { calculateStreaks } from "@/lib/calculations";
import { ChevronLeft, ChevronRight, Flame } from "lucide-react";

interface DayActivity {
  date: string;
  studyMinutes: number;
  completedTopics: number;
  completedExercises: number;
  xpEarned: number;
  notesCreated: number;
  projectActivities: number;
  level: 0 | 1 | 2 | 3 | 4 | 5;
}

function getIntensityLevel(minutes: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (minutes <= 0) return 0;
  if (minutes <= 30) return 1;
  if (minutes <= 60) return 2;
  if (minutes <= 120) return 3;
  if (minutes <= 180) return 4;
  return 5;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4 | 5, string> = {
  0: "bg-card-elevated border border-border/50",
  1: "bg-[#8B5CF6]/25 border border-[#8B5CF6]/30",
  2: "bg-[#8B5CF6]/45 border border-[#8B5CF6]/50",
  3: "bg-[#8B5CF6]/70 border border-[#8B5CF6]/80",
  4: "bg-[#06B6D4]/75 border border-[#06B6D4]/90",
  5: "bg-[#22C55E] border border-[#22C55E]",
};

export function LearningHeatmap() {
  const data = useAppStore((s) => s.data);
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [monthFilter, setMonthFilter] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<DayActivity | null>(null);

  const years = useMemo(() => {
    const yrs = new Set<number>([currentYear, currentYear + 1]);
    if (data) {
      data.studySessions.forEach((s) => yrs.add(Number(s.date.slice(0, 4))));
    }
    return Array.from(yrs).sort();
  }, [currentYear, data]);

  const { weeks, summary, dayMap } = useMemo(() => {
    const map = new Map<string, DayActivity>();
    if (!data) {
      return {
        weeks: [] as DayActivity[][],
        summary: { currentStreak: 0, longestStreak: 0, activeDays: 0, consistency: 0 },
        dayMap: map,
      };
    }

    const startKey = `${selectedYear}-01-01`;
    const endKey = `${selectedYear}-12-31`;

    // Initialize all days in selected year
    let cursor = startKey;
    while (cursor <= endKey) {
      map.set(cursor, {
        date: cursor,
        studyMinutes: 0,
        completedTopics: 0,
        completedExercises: 0,
        xpEarned: 0,
        notesCreated: 0,
        projectActivities: 0,
        level: 0,
      });
      cursor = addDaysLocal(cursor, 1);
    }

    for (const s of data.studySessions) {
      const entry = map.get(s.date);
      if (entry) entry.studyMinutes += s.durationMinutes;
    }

    for (const t of data.topics) {
      if (t.status === "Completed" && t.completionDate) {
        const entry = map.get(t.completionDate);
        if (entry) {
          entry.completedTopics += 1;
          if (t.exerciseCompleted) entry.completedExercises += 1;
        }
      }
    }

    for (const tx of data.xpTransactions) {
      const dk = toLocalDateKey(new Date(tx.createdAt));
      const entry = map.get(dk);
      if (entry) entry.xpEarned += tx.amount;
    }

    for (const n of data.notes) {
      const dk = toLocalDateKey(new Date(n.createdAt));
      const entry = map.get(dk);
      if (entry) entry.notesCreated += 1;
    }

    for (const p of data.projects) {
      const dk = toLocalDateKey(new Date(p.updatedAt));
      const entry = map.get(dk);
      if (entry && (p.status !== "Idea" || p.milestones.some((m) => m.completed))) {
        entry.projectActivities += 1;
      }
    }

    let activeDays = 0;
    for (const entry of map.values()) {
      const effectiveMinutes =
        entry.studyMinutes > 0
          ? entry.studyMinutes
          : entry.completedTopics > 0
            ? 25 * entry.completedTopics
            : 0;
      entry.level = getIntensityLevel(effectiveMinutes);
      if (entry.level > 0) activeDays++;
    }

    const allDays = Array.from(map.values()).filter((d) =>
      monthFilter === null ? true : Number(d.date.slice(5, 7)) === monthFilter
    );

    // Group into columns of 7 (Sun-Sat)
    const grouped: DayActivity[][] = [];
    let currentWeek: DayActivity[] = [];
    if (allDays.length > 0) {
      const [y, m, day] = allDays[0].date.split("-").map(Number);
      const firstWeekday = new Date(y, m - 1, day).getDay();
      for (let pad = 0; pad < firstWeekday; pad++) {
        currentWeek.push({
          date: "",
          studyMinutes: 0,
          completedTopics: 0,
          completedExercises: 0,
          xpEarned: 0,
          notesCreated: 0,
          projectActivities: 0,
          level: 0,
        });
      }
    }

    for (const d of allDays) {
      currentWeek.push(d);
      if (currentWeek.length === 7) {
        grouped.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) grouped.push(currentWeek);

    const { currentStreak, longestStreak } = calculateStreaks(
      data.studySessions,
      data.topics
    );
    const totalDays = Math.max(1, map.size);
    const consistency = Math.round((activeDays / totalDays) * 1000) / 10;

    return {
      weeks: grouped,
      summary: { currentStreak, longestStreak, activeDays, consistency },
      dayMap: map,
    };
  }, [data, selectedYear, monthFilter]);

  const todayStr = toLocalDateKey();
  const activeDetail = selectedDay ?? dayMap.get(todayStr) ?? null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-foreground font-medium">
            <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
            Streak: {summary.currentStreak}d (Best {summary.longestStreak}d)
          </span>
          <span className="text-muted">Active days: {summary.activeDays}</span>
          <span className="text-muted">Consistency: {summary.consistency}%</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() =>
                setMonthFilter((m) => (m === null ? 1 : m <= 1 ? null : m - 1))
              }
              className="rounded border border-border p-1 text-muted hover:text-foreground"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <select
              aria-label="Filter heatmap month"
              value={monthFilter ?? "all"}
              onChange={(e) =>
                setMonthFilter(e.target.value === "all" ? null : Number(e.target.value))
              }
              className="h-7 rounded border border-border bg-background px-2 text-xs text-foreground"
            >
              <option value="all">Full Year</option>
              {[
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ].map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="Next month"
              onClick={() =>
                setMonthFilter((m) => (m === null ? 1 : m >= 12 ? null : m + 1))
              }
              className="rounded border border-border p-1 text-muted hover:text-foreground"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <select
            aria-label="Select heatmap year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="h-7 rounded border border-border bg-background px-2 text-xs text-foreground"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scrollable grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) =>
                day.date ? (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    onMouseEnter={() => setSelectedDay(day)}
                    title={`${day.date}: ${day.studyMinutes}m study, ${day.completedTopics} topics, ${day.xpEarned} XP`}
                    aria-label={`${day.date}, ${day.studyMinutes} minutes studied`}
                    className={`h-3 w-3 rounded-[2px] transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] ${LEVEL_CLASSES[day.level]}`}
                  />
                ) : (
                  <div key={`pad-${wi}-${di}`} className="h-3 w-3" />
                )
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Legend + Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted border-t border-border/60 pt-2">
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4, 5] as const).map((lvl) => (
            <span key={lvl} className={`inline-block h-3 w-3 rounded-[2px] ${LEVEL_CLASSES[lvl]}`} />
          ))}
          <span>More (&gt;180m)</span>
        </div>

        {activeDetail && activeDetail.date && (
          <div className="flex flex-wrap items-center gap-3 text-foreground">
            <span className="font-mono font-medium text-[#06B6D4]">{activeDetail.date}</span>
            <span>Duration: {formatDuration(activeDetail.studyMinutes)}</span>
            <span>Topics: {activeDetail.completedTopics}</span>
            <span>Exercises: {activeDetail.completedExercises}</span>
            <span>XP: {activeDetail.xpEarned}</span>
            <span>Notes: {activeDetail.notesCreated}</span>
            <span>Projects: {activeDetail.projectActivities}</span>
          </div>
        )}
      </div>
    </div>
  );
}
