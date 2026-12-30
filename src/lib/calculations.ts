import type {
  AppDatabaseState,
  Phase,
  Project,
  StudySession,
  Topic,
} from "@/types";
import { addDaysLocal, diffDaysLocal, toLocalDateKey } from "./utils";
import { LEARNING_LEVELS } from "@/data/achievements-seed";

export interface DashboardMetrics {
  overallProgressPercent: number;
  totalActiveTopics: number;
  completedTopics: number;
  skippedTopics: number;
  remainingTopics: number;
  currentPhase: Phase | null;
  currentPhaseProgress: number;
  currentStreak: number;
  longestStreak: number;
  totalStudyMinutes: number;
  todayStudyMinutes: number;
  dailyGoalPercent: number;
  remainingDays: number;
  completedProjects: number;
  totalXp: number;
  currentLevel: (typeof LEARNING_LEVELS)[number];
  nextLevelXp: number | null;
  upcomingRevisionsCount: number;
  overdueRevisionsCount: number;
  estimatedCompletionDate: string;
  scheduleStatus: "On Track" | "Behind Schedule" | "Ahead" | "Not Started";
  requiredMinutesPerDayToFinish: number;
}

/**
 * Overall Progress = Completed Topics / Total Active Topics * 100
 * Skipped topics are tracked separately and excluded from active denominator.
 */
export function calculateOverallProgress(topics: Topic[]): {
  percent: number;
  completed: number;
  active: number;
  skipped: number;
  remaining: number;
} {
  const skipped = topics.filter((t) => t.status === "Skipped").length;
  const activeTopics = topics.filter((t) => t.status !== "Skipped");
  const active = activeTopics.length;
  const completed = activeTopics.filter((t) => t.status === "Completed").length;
  const remaining = Math.max(0, active - completed);
  const percent = active === 0 ? 0 : Math.round((completed / active) * 1000) / 10;
  return { percent, completed, active, skipped, remaining };
}

export function calculatePhaseProgress(phaseId: string, topics: Topic[]): {
  percent: number;
  completed: number;
  active: number;
} {
  const inPhase = topics.filter((t) => t.phaseId === phaseId && t.status !== "Skipped");
  const active = inPhase.length;
  const completed = inPhase.filter((t) => t.status === "Completed").length;
  const percent = active === 0 ? 0 : Math.round((completed / active) * 1000) / 10;
  return { percent, completed, active };
}

export function calculateProjectProgress(project: Project): number {
  const total = project.milestones.length;
  if (total === 0) return project.status === "Completed" ? 100 : 0;
  const done = project.milestones.filter((m) => m.completed).length;
  return Math.round((done / total) * 100);
}

/**
 * Calculates streaks strictly using local calendar dates (YYYY-MM-DD).
 * An active day is any date with at least 1 logged study minute or a completed topic on that date.
 */
export function calculateStreaks(
  sessions: StudySession[],
  topics: Topic[],
  todayKey: string = toLocalDateKey()
): { currentStreak: number; longestStreak: number; activeDateSet: Set<string> } {
  const activeDateSet = new Set<string>();
  for (const s of sessions) {
    if (s.durationMinutes > 0 && s.date) activeDateSet.add(s.date);
  }
  for (const t of topics) {
    if (t.status === "Completed" && t.completionDate) {
      activeDateSet.add(t.completionDate);
    }
  }

  if (activeDateSet.size === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDateSet };
  }

  // Current streak: count backwards from today (or yesterday if today not logged yet)
  let currentStreak = 0;
  let cursor = activeDateSet.has(todayKey) ? todayKey : addDaysLocal(todayKey, -1);
  if (activeDateSet.has(cursor)) {
    while (activeDateSet.has(cursor)) {
      currentStreak++;
      cursor = addDaysLocal(cursor, -1);
    }
  }

  // Longest streak across sorted active dates
  const sortedDates = Array.from(activeDateSet).sort();
  let longestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sortedDates) {
    if (prev && diffDaysLocal(prev, d) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = d;
  }

  return { currentStreak, longestStreak, activeDateSet };
}

/**
 * Transparent skill proficiency per phase/domain (0-100 or null when insufficient data).
 * Combines: topic completion ratio (40%), assessment scores (25%), exercises (20%), confidence (15%).
 */
export function calculateDomainProficiency(
  phaseId: string,
  topics: Topic[],
  projects: Project[]
): { score: number | null; label: string } {
  const phaseTopics = topics.filter((t) => t.phaseId === phaseId && t.status !== "Skipped");
  if (phaseTopics.length === 0) return { score: null, label: "Insufficient data" };

  const touched = phaseTopics.filter(
    (t) =>
      t.status === "Completed" ||
      t.status === "In Progress" ||
      t.status === "Needs Revision" ||
      t.exerciseCompleted ||
      t.confidenceRating !== null ||
      t.assessmentScore !== null
  );
  if (touched.length === 0) {
    return { score: null, label: "Insufficient data" };
  }

  const completionRatio =
    phaseTopics.filter((t) => t.status === "Completed").length / phaseTopics.length;
  const exerciseRatio =
    phaseTopics.filter((t) => t.exerciseCompleted).length / phaseTopics.length;

  const assessed = phaseTopics.filter((t) => t.assessmentScore !== null);
  const assessmentRatio =
    assessed.length > 0
      ? assessed.reduce((acc, t) => acc + (t.assessmentScore ?? 0), 0) / assessed.length / 100
      : completionRatio;

  const rated = phaseTopics.filter((t) => t.confidenceRating !== null);
  const confidenceRatio =
    rated.length > 0
      ? rated.reduce((acc, t) => acc + (t.confidenceRating ?? 0), 0) / (rated.length * 5)
      : completionRatio;

  const phaseProjects = projects.filter((p) => p.phaseId === phaseId);
  const projectRatio =
    phaseProjects.length > 0
      ? phaseProjects.reduce((acc, p) => acc + calculateProjectProgress(p) / 100, 0) /
        phaseProjects.length
      : completionRatio;

  const weighted =
    completionRatio * 0.35 +
    assessmentRatio * 0.25 +
    exerciseRatio * 0.15 +
    confidenceRatio * 0.15 +
    projectRatio * 0.1;

  const score = Math.round(weighted * 100);
  return { score, label: `${score}%` };
}

export function getLevelForXp(xp: number): {
  current: (typeof LEARNING_LEVELS)[number];
  nextXp: number | null;
} {
  let current: (typeof LEARNING_LEVELS)[number] = LEARNING_LEVELS[0];
  let nextXp: number | null = LEARNING_LEVELS[1].minXp;
  for (let i = 0; i < LEARNING_LEVELS.length; i++) {
    if (xp >= LEARNING_LEVELS[i].minXp) {
      current = LEARNING_LEVELS[i];
      nextXp = LEARNING_LEVELS[i + 1]?.minXp ?? null;
    }
  }
  return { current, nextXp };
}

export function calculateDashboardMetrics(
  state: AppDatabaseState,
  todayKey: string = toLocalDateKey()
): DashboardMetrics {
  const { percent, completed, active, skipped, remaining } = calculateOverallProgress(state.topics);
  const sortedPhases = [...state.phases].sort((a, b) => a.orderIndex - b.orderIndex);

  // Current phase = first phase with incomplete active topics, or last phase if all done
  let currentPhase: Phase | null = sortedPhases[0] ?? null;
  for (const ph of sortedPhases) {
    const pp = calculatePhaseProgress(ph.id, state.topics);
    if (pp.active > 0 && pp.completed < pp.active) {
      currentPhase = ph;
      break;
    }
  }
  const currentPhaseProgress = currentPhase
    ? calculatePhaseProgress(currentPhase.id, state.topics).percent
    : 0;

  const { currentStreak, longestStreak } = calculateStreaks(
    state.studySessions,
    state.topics,
    todayKey
  );

  const totalStudyMinutes = state.studySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const todayStudyMinutes = state.studySessions
    .filter((s) => s.date === todayKey)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const dailyTarget = Math.max(1, state.profile.dailyTargetMinutes);
  const dailyGoalPercent = Math.min(100, Math.round((todayStudyMinutes / dailyTarget) * 100));

  const remainingDays = Math.max(
    0,
    diffDaysLocal(todayKey, state.profile.targetCompletionDate)
  );

  const completedProjects = state.projects.filter((p) => p.status === "Completed").length;
  const totalXp = state.xpTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const { current: currentLevel, nextXp: nextLevelXp } = getLevelForXp(totalXp);

  const overdueRevisionsCount = state.revisions.filter(
    (r) => r.nextReviewDate < todayKey
  ).length;
  const upcomingRevisionsCount = state.revisions.filter(
    (r) => r.nextReviewDate >= todayKey && r.nextReviewDate <= addDaysLocal(todayKey, 7)
  ).length;

  const remainingEstimatedMinutes = state.topics
    .filter((t) => t.status !== "Completed" && t.status !== "Skipped")
    .reduce((sum, t) => sum + Math.max(15, t.estimatedMinutes - t.actualMinutes), 0);

  const daysNeededAtCurrentGoal = Math.ceil(remainingEstimatedMinutes / dailyTarget);
  const estimatedCompletionDate = addDaysLocal(todayKey, daysNeededAtCurrentGoal);
  const requiredMinutesPerDayToFinish =
    remainingDays > 0 ? Math.ceil(remainingEstimatedMinutes / remainingDays) : remainingEstimatedMinutes;

  // Schedule status vs expected linear progress since startDate
  const totalDuration = Math.max(1, state.profile.learningDurationDays);
  const elapsedDays = Math.max(0, diffDaysLocal(state.profile.startDate, todayKey));
  const expectedPercent = Math.min(100, (elapsedDays / totalDuration) * 100);

  let scheduleStatus: DashboardMetrics["scheduleStatus"] = "Not Started";
  if (completed === 0 && totalStudyMinutes === 0 && elapsedDays === 0) {
    scheduleStatus = "Not Started";
  } else if (percent >= expectedPercent + 3) {
    scheduleStatus = "Ahead";
  } else if (percent + 5 < expectedPercent) {
    scheduleStatus = "Behind Schedule";
  } else {
    scheduleStatus = "On Track";
  }

  return {
    overallProgressPercent: percent,
    totalActiveTopics: active,
    completedTopics: completed,
    skippedTopics: skipped,
    remainingTopics: remaining,
    currentPhase,
    currentPhaseProgress,
    currentStreak,
    longestStreak,
    totalStudyMinutes,
    todayStudyMinutes,
    dailyGoalPercent,
    remainingDays,
    completedProjects,
    totalXp,
    currentLevel,
    nextLevelXp,
    upcomingRevisionsCount,
    overdueRevisionsCount,
    estimatedCompletionDate,
    scheduleStatus,
    requiredMinutesPerDayToFinish,
  };
}

export function generateLearningInsights(
  state: AppDatabaseState,
  todayKey: string = toLocalDateKey()
): string[] {
  const insights: string[] = [];
  const metrics = calculateDashboardMetrics(state, todayKey);
  const sevenDaysAgo = addDaysLocal(todayKey, -6);

  const completedLast7Days = state.topics.filter(
    (t) => t.status === "Completed" && t.completionDate && t.completionDate >= sevenDaysAgo
  ).length;
  insights.push(`You completed ${completedLast7Days} topic${completedLast7Days === 1 ? "" : "s"} in the last 7 days.`);

  const dueRevisions = state.revisions.filter((r) => r.nextReviewDate <= todayKey).length;
  if (dueRevisions > 0) {
    insights.push(`${dueRevisions} topic${dueRevisions === 1 ? " is" : "s are"} waiting for spaced repetition review.`);
  }

  const lowConfidencePhases = state.phases
    .map((p) => {
      const rated = state.topics.filter((t) => t.phaseId === p.id && t.confidenceRating !== null);
      if (rated.length === 0) return null;
      const avg = rated.reduce((s, t) => s + (t.confidenceRating ?? 0), 0) / rated.length;
      return avg < 3 ? { title: p.title, avg } : null;
    })
    .filter(Boolean) as { title: string; avg: number }[];

  if (lowConfidencePhases.length > 0) {
    insights.push(
      `Your confidence score in "${lowConfidencePhases[0].title}" averages ${lowConfidencePhases[0].avg.toFixed(1)}/5 — schedule a revision session.`
    );
  }

  const deltaMins = metrics.requiredMinutesPerDayToFinish - state.profile.dailyTargetMinutes;
  if (deltaMins > 10 && metrics.remainingTopics > 0) {
    insights.push(
      `Estimated remaining syllabus requires ~${deltaMins} additional minutes per day beyond your ${state.profile.dailyTargetMinutes}m target to finish by ${state.profile.targetCompletionDate}.`
    );
  } else if (metrics.remainingTopics > 0) {
    insights.push(
      `At ${state.profile.dailyTargetMinutes} minutes/day, your estimated completion date is ${metrics.estimatedCompletionDate}.`
    );
  }

  return insights;
}
