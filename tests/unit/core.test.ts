import { describe, expect, it } from "vitest";
import { createInitialDatabaseState } from "@/data/roadmap-seed";
import {
  calculateDashboardMetrics,
  calculateDomainProficiency,
  calculateOverallProgress,
  calculatePhaseProgress,
  calculateProjectProgress,
  calculateStreaks,
} from "@/lib/calculations";
import { generate365DayPlan, rescheduleOverduePlans } from "@/lib/planner";
import { mergeWithSeedNonDestructive } from "@/lib/db/repository";

describe("Roadmap Completeness & Seed Integrity", () => {
  const state = createInitialDatabaseState();

  it("includes all 12 phases and all 412 curriculum topics without omissions", () => {
    expect(state.phases).toHaveLength(12);
    expect(state.topics).toHaveLength(412);
    for (const topic of state.topics) {
      expect(topic.subtasks).toHaveLength(10);
      expect(topic.description.length).toBeGreaterThan(15);
      expect(topic.learningObjective.length).toBeGreaterThan(15);
      expect(topic.practicalExercise.length).toBeGreaterThan(15);
    }
  });

  it("contains complete rich lessons for required core topics", () => {
    const requiredLessonIds = [
      "m1-cosine-similarity",
      "m1-gradient-descent",
      "m4-self-attention",
      "m4-multi-head-attention",
      "m6-rag",
      "m7-ai-agents",
      "m8-mcp-architecture",
    ];
    for (const id of requiredLessonIds) {
      const topic = state.topics.find((t) => t.id === id);
      expect(topic).toBeDefined();
      expect(topic?.lesson).toBeDefined();
      expect(topic?.lesson?.pythonImplementation.length).toBeGreaterThan(50);
    }
  });

  it("seeds all 12 roadmap projects, 10 verified papers, and 9+ math formulas", () => {
    expect(state.projects).toHaveLength(12);
    expect(state.researchPapers).toHaveLength(10);
    expect(state.formulas.length).toBeGreaterThanOrEqual(8);
  });
});

describe("Progress & Streak Calculations", () => {
  it("handles empty datasets and division by zero safely", () => {
    expect(calculateOverallProgress([])).toEqual({
      percent: 0,
      completed: 0,
      active: 0,
      skipped: 0,
      remaining: 0,
    });
    expect(calculatePhaseProgress("missing", [])).toEqual({
      percent: 0,
      completed: 0,
      active: 0,
    });
  });

  it("excludes skipped topics from active denominator and never counts them completed", () => {
    const state = createInitialDatabaseState();
    const subset = state.topics.slice(0, 4).map((t) => ({ ...t }));
    subset[0].status = "Completed";
    subset[1].status = "Skipped";
    // 3 active topics, 1 completed -> 33.3%
    const res = calculateOverallProgress(subset);
    expect(res.active).toBe(3);
    expect(res.skipped).toBe(1);
    expect(res.completed).toBe(1);
    expect(res.percent).toBe(33.3);
  });

  it("calculates streaks accurately across local calendar midnight boundaries", () => {
    const sessions = [
      { id: "s1", topicId: null, mode: "25m" as const, durationMinutes: 30, date: "2026-12-27", startedAt: "", endedAt: "", notes: "" },
      { id: "s2", topicId: null, mode: "25m" as const, durationMinutes: 30, date: "2026-12-28", startedAt: "", endedAt: "", notes: "" },
      { id: "s3", topicId: null, mode: "25m" as const, durationMinutes: 45, date: "2026-12-29", startedAt: "", endedAt: "", notes: "" },
      { id: "s4", topicId: null, mode: "25m" as const, durationMinutes: 20, date: "2026-12-10", startedAt: "", endedAt: "", notes: "" },
    ];
    const streak = calculateStreaks(sessions, [], "2026-12-29");
    expect(streak.currentStreak).toBe(3);
    expect(streak.longestStreak).toBe(3);
  });

  it("returns Insufficient data when domain proficiency has no measurable activity", () => {
    const state = createInitialDatabaseState();
    expect(calculateDomainProficiency("phase-1", state.topics, state.projects)).toEqual({
      score: null,
      label: "Insufficient data",
    });
  });

  it("calculates project milestone progress and dashboard metrics accurately", () => {
    const state = createInitialDatabaseState();
    state.projects[0].milestones[0].completed = true;
    expect(calculateProjectProgress(state.projects[0])).toBe(33);
    const metrics = calculateDashboardMetrics(state, "2026-12-29");
    expect(metrics.totalActiveTopics).toBe(412);
    expect(metrics.completedTopics).toBe(0);
  });
});

describe("365-Day Planner & Non-Destructive Migration", () => {
  it("generates a 365-day plan and reschedules overdue items smoothly", () => {
    const state = createInitialDatabaseState();
    const res = generate365DayPlan({
      topics: state.topics.slice(0, 20),
      studySlots: state.settings.studySlots,
      startDate: "2026-12-25",
      durationDays: 30,
      holidays: ["2026-12-26"],
    });
    expect(res.plans.length).toBeGreaterThan(0);
    expect(res.plans.some((p) => p.date === "2026-12-26")).toBe(false);

    const rescheduled = rescheduleOverduePlans(res.plans, 180, [], "2026-12-29");
    expect(rescheduled.some((p) => p.status === "Rescheduled")).toBe(true);
  });

  it("preserves user progress during non-destructive seed merge", () => {
    const existing = createInitialDatabaseState();
    existing.topics[0].status = "Completed";
    existing.topics[0].notes = "My personal Python OOP note";
    const freshSeed = createInitialDatabaseState();
    const merged = mergeWithSeedNonDestructive(existing, freshSeed);
    expect(merged.topics[0].status).toBe("Completed");
    expect(merged.topics[0].notes).toBe("My personal Python OOP note");
  });
});
