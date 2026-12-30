"use client";

import { create } from "zustand";
import type {
  AppDatabaseState,
  DailyPlanItem,
  Flashcard,
  LearningResource,
  MathFormula,
  Note,
  PaperStatus,
  Phase,
  Project,
  ProjectStatus,
  ResearchPaper,
  RevisionRating,
  StudySession,
  Topic,
  TopicStatus,
  UserProfile,
  UserSettings,
} from "@/types";
import { createDefaultSubtasks, createInitialDatabaseState } from "@/data/roadmap-seed";
import { ACHIEVEMENTS_SEED, XP_RULES } from "@/data/achievements-seed";
import { repository } from "@/lib/db/repository";
import { calculateDashboardMetrics, calculateStreaks } from "@/lib/calculations";
import { generate365DayPlan, rescheduleOverduePlans } from "@/lib/planner";
import { addDaysLocal, generateId, toLocalDateKey } from "@/lib/utils";

const REVISION_LADDER = [1, 3, 7, 14, 30, 60, 90];

function nextLadderInterval(currentDays: number, rating: RevisionRating): number {
  if (rating === "Again") return 1;
  if (rating === "Hard") return Math.max(1, Math.round(currentDays * 1.2));
  const idx = REVISION_LADDER.findIndex((d) => d >= currentDays);
  if (rating === "Easy") {
    if (idx === -1) return Math.min(180, Math.round(currentDays * 1.6));
    return REVISION_LADDER[Math.min(REVISION_LADDER.length - 1, idx + 2)];
  }
  // Good
  if (idx === -1) return Math.min(120, Math.round(currentDays * 1.4));
  return REVISION_LADDER[Math.min(REVISION_LADDER.length - 1, idx + 1)];
}

function awardXpIdempotent(
  state: AppDatabaseState,
  sourceKey: string,
  amount: number,
  reason: string
): AppDatabaseState {
  if (state.xpTransactions.some((t) => t.sourceKey === sourceKey)) {
    return state;
  }
  const now = new Date().toISOString();
  return {
    ...state,
    xpTransactions: [
      ...state.xpTransactions,
      { id: generateId("xp"), sourceKey, amount, reason, createdAt: now },
    ],
    activityLogs: [
      {
        id: generateId("act"),
        actionType: "xp",
        description: `${reason} (+${amount} XP)`,
        xpDelta: amount,
        createdAt: now,
      },
      ...state.activityLogs,
    ].slice(0, 200),
  };
}

function evaluateAchievements(state: AppDatabaseState): AppDatabaseState {
  const already = new Set(state.unlockedAchievements.map((u) => u.achievementId));
  const toUnlock: string[] = [];

  const completedTopics = state.topics.filter((t) => t.status === "Completed");
  const completedCount = completedTopics.length;
  const { longestStreak, currentStreak } = calculateStreaks(state.studySessions, state.topics);
  const maxStreak = Math.max(longestStreak, currentStreak);
  const totalMinutes = state.studySessions.reduce((s, x) => s + x.durationMinutes, 0);
  const completedProjects = state.projects.filter((p) => p.status === "Completed").length;

  if (completedCount >= 1) toUnlock.push("ach-first-topic");
  if (completedCount >= 10) toUnlock.push("ach-10-topics");
  if (completedCount >= 50) toUnlock.push("ach-50-topics");
  if (completedCount >= 100) toUnlock.push("ach-100-topics");
  if (maxStreak >= 7) toUnlock.push("ach-7-streak");
  if (maxStreak >= 30) toUnlock.push("ach-30-streak");
  if (maxStreak >= 100) toUnlock.push("ach-100-streak");
  if (completedProjects >= 1) toUnlock.push("ach-first-project");

  const mathTopics = state.topics.filter((t) => t.moduleId === "mod-m1-math");
  if (mathTopics.length > 0 && mathTopics.every((t) => t.status === "Completed")) {
    toUnlock.push("ach-math-master");
  }

  const transformerIds = ["m4-self-attention", "m4-multi-head-attention", "m4-transformer-arch"];
  if (
    transformerIds.every(
      (id) => state.topics.find((t) => t.id === id)?.status === "Completed"
    )
  ) {
    toUnlock.push("ach-transformer-explorer");
  }

  if (state.topics.filter((t) => t.phaseId === "phase-6" && t.status === "Completed").length >= 15) {
    toUnlock.push("ach-rag-specialist");
  }
  if (
    state.topics.filter(
      (t) => (t.phaseId === "phase-7" || t.phaseId === "phase-8") && t.status === "Completed"
    ).length >= 15
  ) {
    toUnlock.push("ach-agent-builder");
  }

  const understoodPapers = state.researchPapers.filter(
    (p) => p.status === "Understood" || p.status === "Implemented"
  ).length;
  if (understoodPapers >= 5) toUnlock.push("ach-research-enthusiast");

  if (totalMinutes >= 6000) toUnlock.push("ach-100-hours");
  if (totalMinutes >= 30000) toUnlock.push("ach-500-hours");

  const allPhasesDone = state.phases.every((ph) => {
    const active = state.topics.filter((t) => t.phaseId === ph.id && t.status !== "Skipped");
    return active.length > 0 && active.every((t) => t.status === "Completed");
  });
  if (allPhasesDone) toUnlock.push("ach-365-journey");

  const newlyUnlocked = toUnlock.filter((id) => !already.has(id) && ACHIEVEMENTS_SEED.some((a) => a.id === id));
  if (newlyUnlocked.length === 0) return state;

  const now = new Date().toISOString();
  return {
    ...state,
    unlockedAchievements: [
      ...state.unlockedAchievements,
      ...newlyUnlocked.map((achievementId) => ({ achievementId, unlockedAt: now })),
    ],
    activityLogs: [
      ...newlyUnlocked.map((id) => ({
        id: generateId("act"),
        actionType: "achievement",
        entityId: id,
        description: `Unlocked Achievement: ${ACHIEVEMENTS_SEED.find((a) => a.id === id)?.title ?? id}`,
        xpDelta: 0,
        createdAt: now,
      })),
      ...state.activityLogs,
    ].slice(0, 200),
  };
}

interface AppStore {
  data: AppDatabaseState | null;
  hydrated: boolean;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  init: () => Promise<void>;
  commit: (updater: (prev: AppDatabaseState) => AppDatabaseState) => void;

  // Topics & Tasks
  setTopicStatus: (topicId: string, status: TopicStatus) => void;
  toggleSubtask: (topicId: string, subtaskId: string) => void;
  addSubtask: (topicId: string, title: string) => void;
  updateTopic: (topicId: string, patch: Partial<Topic>) => void;
  addCustomTopic: (topic: Partial<Topic> & { title: string; phaseId: string; moduleId: string }) => Topic;
  duplicateTopic: (topicId: string) => void;
  deleteTopic: (topicId: string) => void;
  reorderTopics: (sourceId: string, targetId: string) => void;
  bulkUpdateTopicStatus: (topicIds: string[], status: TopicStatus) => void;
  addCustomPhase: (title: string, description: string) => void;
  submitAssessment: (topicId: string, scorePercent: number) => void;

  // Planner & Calendar
  generateSchedule: () => { extraMinutesNeeded: number; recommendedExtendedDays: number };
  rescheduleOverdue: () => void;
  updatePlanItemStatus: (planId: string, status: DailyPlanItem["status"]) => void;

  // Focus Timer & Sessions
  logStudySession: (session: Omit<StudySession, "id"> & { id?: string }) => boolean;

  // Revisions & Flashcards
  reviewTopicRevision: (topicId: string, rating: RevisionRating) => void;
  scheduleManualRevision: (topicId: string, dateKey: string) => void;
  addFlashcard: (card: Omit<Flashcard, "id" | "intervalDays" | "nextReviewDate" | "lastReviewedAt">) => void;
  reviewFlashcard: (cardId: string, rating: RevisionRating) => void;

  // Projects
  updateProject: (projectId: string, patch: Partial<Project>) => void;
  setProjectStatus: (projectId: string, status: ProjectStatus) => void;
  toggleProjectMilestone: (projectId: string, milestoneId: string) => void;

  // Notes
  upsertNote: (note: Partial<Note> & { id?: string; title: string; content: string }) => Note;
  deleteNote: (noteId: string) => void;

  // Papers & Resources & Formulas
  updatePaper: (paperId: string, patch: Partial<ResearchPaper>) => void;
  setPaperStatus: (paperId: string, status: PaperStatus) => void;
  addPaper: (paper: Omit<ResearchPaper, "id">) => void;
  addResource: (resource: Omit<LearningResource, "id">) => void;
  updateResource: (id: string, patch: Partial<LearningResource>) => void;
  updateFormula: (id: string, patch: Partial<MathFormula>) => void;

  // Profile, Settings, Backup, Sync
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  importBackup: (state: AppDatabaseState) => Promise<void>;
  resetAllProgress: () => Promise<void>;
}

export const useAppStore = create<AppStore>((set, get) => ({
  data: null,
  hydrated: false,
  commandPaletteOpen: false,

  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  init: async () => {
    if (get().hydrated && get().data) return;
    const loaded = await repository.load(createInitialDatabaseState);
    // Apply theme immediately on client
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", loaded.settings.theme === "dark");
    }
    set({ data: loaded, hydrated: true });
  },

  commit: (updater) => {
    const current = get().data;
    if (!current) return;
    let next = updater(current);
    next = evaluateAchievements(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next.settings.theme === "dark");
    }
    set({ data: next });
    void repository.save(next);
  },

  setTopicStatus: (topicId, status) => {
    get().commit((prev) => {
      const today = toLocalDateKey();
      const now = new Date().toISOString();
      let nextState: AppDatabaseState = {
        ...prev,
        topics: prev.topics.map((t) => {
          if (t.id !== topicId) return t;
          return {
            ...t,
            status,
            startDate: t.startDate ?? (status !== "Not Started" ? today : null),
            completionDate: status === "Completed" ? today : status === "Not Started" ? null : t.completionDate,
            revisionDate:
              status === "Completed" && !t.revisionDate
                ? addDaysLocal(today, 1)
                : t.revisionDate,
            updatedAt: now,
          };
        }),
      };

      const target = nextState.topics.find((t) => t.id === topicId);
      if (status === "Completed" && target) {
        nextState = awardXpIdempotent(
          nextState,
          `topic_complete:${topicId}`,
          XP_RULES.TOPIC_COMPLETE,
          `Completed topic "${target.title}"`
        );

        // Ensure a revision entry exists
        if (!nextState.revisions.some((r) => r.topicId === topicId)) {
          nextState = {
            ...nextState,
            revisions: [
              ...nextState.revisions,
              {
                id: generateId("rev"),
                topicId,
                intervalDays: 1,
                easeFactor: 2.5,
                repetitions: 0,
                nextReviewDate: addDaysLocal(today, 1),
                lastReviewedAt: null,
                lastRating: null,
                history: [],
              },
            ],
          };
        }
      }
      return nextState;
    });
  },

  toggleSubtask: (topicId, subtaskId) => {
    get().commit((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
            }
          : t
      ),
    }));
  },

  addSubtask: (topicId, title) => {
    if (!title.trim()) return;
    get().commit((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              subtasks: [
                ...t.subtasks,
                {
                  id: generateId("sub"),
                  topicId,
                  title: title.trim(),
                  completed: false,
                  orderIndex: t.subtasks.length,
                },
              ],
            }
          : t
      ),
    }));
  },

  updateTopic: (topicId, patch) => {
    get().commit((prev) => {
      let nextState: AppDatabaseState = {
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
        ),
      };
      const updated = nextState.topics.find((t) => t.id === topicId);
      if (patch.exerciseCompleted && updated) {
        nextState = awardXpIdempotent(
          nextState,
          `exercise_complete:${topicId}`,
          XP_RULES.EXERCISE_COMPLETE,
          `Completed practical exercise for "${updated.title}"`
        );
      }
      return nextState;
    });
  },

  addCustomTopic: (input) => {
    const id = generateId("custom-topic");
    const now = new Date().toISOString();
    const currentCount = get().data?.topics.length ?? 0;
    const newTopic: Topic = {
      id,
      phaseId: input.phaseId,
      moduleId: input.moduleId,
      title: input.title,
      description: input.description ?? `Custom learning topic: ${input.title}`,
      learningObjective: input.learningObjective ?? `Master ${input.title} with hands-on implementation.`,
      difficulty: input.difficulty ?? "Intermediate",
      priority: input.priority ?? "High",
      estimatedMinutes: input.estimatedMinutes ?? 60,
      actualMinutes: 0,
      status: input.status ?? "Not Started",
      startDate: null,
      dueDate: input.dueDate ?? null,
      completionDate: null,
      prerequisites: input.prerequisites ?? [],
      notes: input.notes ?? "",
      resourceLinks: input.resourceLinks ?? [],
      practicalExercise: input.practicalExercise ?? `Complete a hands-on exercise for ${input.title}.`,
      exerciseCompleted: false,
      githubRepoUrl: "",
      confidenceRating: null,
      revisionDate: null,
      tags: input.tags ?? ["Custom"],
      bookmarked: false,
      attachments: [],
      subtasks: createDefaultSubtasks(id),
      assessmentQuestions: [],
      assessmentScore: null,
      isExploratory: input.isExploratory ?? false,
      isCustom: true,
      orderIndex: currentCount,
      createdAt: now,
      updatedAt: now,
    };
    get().commit((prev) => ({
      ...prev,
      topics: [...prev.topics, newTopic],
    }));
    return newTopic;
  },

  duplicateTopic: (topicId) => {
    const orig = get().data?.topics.find((t) => t.id === topicId);
    if (!orig) return;
    const newId = generateId("topic-copy");
    const now = new Date().toISOString();
    get().commit((prev) => ({
      ...prev,
      topics: [
        ...prev.topics,
        {
          ...orig,
          id: newId,
          title: `${orig.title} (Copy)`,
          status: "Not Started",
          completionDate: null,
          actualMinutes: 0,
          exerciseCompleted: false,
          assessmentScore: null,
          isCustom: true,
          subtasks: orig.subtasks.map((s, i) => ({
            ...s,
            id: `${newId}-sub-${i}`,
            topicId: newId,
            completed: false,
          })),
          orderIndex: prev.topics.length,
          createdAt: now,
          updatedAt: now,
        },
      ],
    }));
  },

  deleteTopic: (topicId) => {
    get().commit((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
      revisions: prev.revisions.filter((r) => r.topicId !== topicId),
      dailyPlans: prev.dailyPlans.filter((p) => p.topicId !== topicId),
    }));
  },

  reorderTopics: (sourceId, targetId) => {
    if (sourceId === targetId) return;
    get().commit((prev) => {
      const sorted = [...prev.topics].sort((a, b) => a.orderIndex - b.orderIndex);
      const fromIdx = sorted.findIndex((t) => t.id === sourceId);
      const toIdx = sorted.findIndex((t) => t.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = sorted.splice(fromIdx, 1);
      sorted.splice(toIdx, 0, moved);
      return {
        ...prev,
        topics: sorted.map((t, idx) => ({ ...t, orderIndex: idx })),
      };
    });
  },

  bulkUpdateTopicStatus: (topicIds, status) => {
    for (const id of topicIds) {
      get().setTopicStatus(id, status);
    }
  },

  addCustomPhase: (title, description) => {
    if (!title.trim()) return;
    const phaseId = generateId("phase-custom");
    const moduleId = generateId("mod-custom");
    get().commit((prev) => {
      const nextMonth = prev.phases.length + 1;
      const newPhase: Phase = {
        id: phaseId,
        monthNumber: nextMonth,
        title: title.trim(),
        description: description.trim() || "Custom specialization phase",
        skillNodeId: "node-sysdesign",
        orderIndex: prev.phases.length,
        isCustom: true,
      };
      return {
        ...prev,
        phases: [...prev.phases, newPhase],
        modules: [
          ...prev.modules,
          { id: moduleId, phaseId, title: `${title.trim()} Module`, orderIndex: prev.modules.length },
        ],
      };
    });
  },

  submitAssessment: (topicId, scorePercent) => {
    get().commit((prev) => {
      const target = prev.topics.find((t) => t.id === topicId);
      let nextState: AppDatabaseState = {
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                assessmentScore: Math.max(t.assessmentScore ?? 0, scorePercent),
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      };
      if (scorePercent >= 50 && target) {
        nextState = awardXpIdempotent(
          nextState,
          `assessment_complete:${topicId}`,
          XP_RULES.ASSESSMENT_COMPLETE,
          `Passed self-assessment for "${target.title}" (${scorePercent}%)`
        );
      }
      return nextState;
    });
  },

  generateSchedule: () => {
    const current = get().data;
    if (!current) return { extraMinutesNeeded: 0, recommendedExtendedDays: 0 };
    const result = generate365DayPlan({
      topics: current.topics,
      studySlots: current.settings.studySlots,
      startDate: current.profile.startDate,
      durationDays: current.profile.learningDurationDays,
      holidays: current.settings.holidays,
      existingPlans: current.dailyPlans,
    });
    get().commit((prev) => ({
      ...prev,
      dailyPlans: result.plans,
    }));
    return {
      extraMinutesNeeded: result.extraMinutesNeeded,
      recommendedExtendedDays: result.recommendedExtendedDays,
    };
  },

  rescheduleOverdue: () => {
    get().commit((prev) => ({
      ...prev,
      dailyPlans: rescheduleOverduePlans(
        prev.dailyPlans,
        prev.profile.dailyTargetMinutes,
        prev.settings.holidays
      ),
    }));
  },

  updatePlanItemStatus: (planId, status) => {
    get().commit((prev) => ({
      ...prev,
      dailyPlans: prev.dailyPlans.map((p) => (p.id === planId ? { ...p, status } : p)),
    }));
  },

  logStudySession: (input) => {
    const current = get().data;
    if (!current || input.durationMinutes <= 0) return false;
    const sessionId = input.id ?? generateId("sess");
    // Prevent duplicate study-time entries
    if (
      current.studySessions.some(
        (s) =>
          s.id === sessionId ||
          (s.startedAt === input.startedAt &&
            s.endedAt === input.endedAt &&
            s.topicId === input.topicId)
      )
    ) {
      return false;
    }

    const session: StudySession = { ...input, id: sessionId };
    get().commit((prev) => {
      let nextState: AppDatabaseState = {
        ...prev,
        studySessions: [session, ...prev.studySessions],
        topics: input.topicId
          ? prev.topics.map((t) =>
              t.id === input.topicId
                ? { ...t, actualMinutes: t.actualMinutes + input.durationMinutes }
                : t
            )
          : prev.topics,
        activityLogs: [
          {
            id: generateId("act"),
            actionType: "study_session",
            entityId: session.id,
            description: `Logged ${session.durationMinutes}m focus session${
              session.topicTitle ? ` on ${session.topicTitle}` : ""
            }`,
            xpDelta: 0,
            createdAt: new Date().toISOString(),
          },
          ...prev.activityLogs,
        ].slice(0, 200),
      };

      const todayMetrics = calculateDashboardMetrics(nextState, session.date);
      if (todayMetrics.todayStudyMinutes >= nextState.profile.dailyTargetMinutes) {
        nextState = awardXpIdempotent(
          nextState,
          `daily_goal:${session.date}`,
          XP_RULES.DAILY_GOAL_COMPLETE,
          `Reached daily study goal (${session.date})`
        );
      }
      return nextState;
    });
    return true;
  },

  reviewTopicRevision: (topicId, rating) => {
    const today = toLocalDateKey();
    const now = new Date().toISOString();
    get().commit((prev) => {
      const existing = prev.revisions.find((r) => r.topicId === topicId);
      const currInterval = existing?.intervalDays ?? 1;
      const nextInterval = nextLadderInterval(currInterval, rating);
      const nextDate = addDaysLocal(today, nextInterval);

      const updatedRevisions = existing
        ? prev.revisions.map((r) =>
            r.topicId === topicId
              ? {
                  ...r,
                  intervalDays: nextInterval,
                  repetitions: r.repetitions + 1,
                  nextReviewDate: nextDate,
                  lastReviewedAt: now,
                  lastRating: rating,
                  history: [...r.history, { date: today, rating, intervalDays: nextInterval }],
                }
              : r
          )
        : [
            ...prev.revisions,
            {
              id: generateId("rev"),
              topicId,
              intervalDays: nextInterval,
              easeFactor: 2.5,
              repetitions: 1,
              nextReviewDate: nextDate,
              lastReviewedAt: now,
              lastRating: rating,
              history: [{ date: today, rating, intervalDays: nextInterval }],
            },
          ];

      let nextState: AppDatabaseState = {
        ...prev,
        revisions: updatedRevisions,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                revisionDate: nextDate,
                status: rating === "Again" ? "Needs Revision" : t.status === "Needs Revision" ? "Completed" : t.status,
              }
            : t
        ),
      };

      const topicTitle = prev.topics.find((t) => t.id === topicId)?.title ?? topicId;
      nextState = awardXpIdempotent(
        nextState,
        `revision:${topicId}:${today}`,
        XP_RULES.REVISION_COMPLETE,
        `Completed spaced repetition review for "${topicTitle}" (${rating})`
      );
      return nextState;
    });
  },

  scheduleManualRevision: (topicId, dateKey) => {
    get().commit((prev) => {
      const exists = prev.revisions.some((r) => r.topicId === topicId);
      return {
        ...prev,
        revisions: exists
          ? prev.revisions.map((r) =>
              r.topicId === topicId ? { ...r, nextReviewDate: dateKey } : r
            )
          : [
              ...prev.revisions,
              {
                id: generateId("rev"),
                topicId,
                intervalDays: 1,
                easeFactor: 2.5,
                repetitions: 0,
                nextReviewDate: dateKey,
                lastReviewedAt: null,
                lastRating: null,
                history: [],
              },
            ],
        topics: prev.topics.map((t) =>
          t.id === topicId ? { ...t, revisionDate: dateKey } : t
        ),
      };
    });
  },

  addFlashcard: (card) => {
    const today = toLocalDateKey();
    get().commit((prev) => ({
      ...prev,
      flashcards: [
        ...prev.flashcards,
        {
          ...card,
          id: generateId("fc"),
          intervalDays: 1,
          nextReviewDate: today,
          lastReviewedAt: null,
        },
      ],
    }));
  },

  reviewFlashcard: (cardId, rating) => {
    const today = toLocalDateKey();
    const now = new Date().toISOString();
    get().commit((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((fc) => {
        if (fc.id !== cardId) return fc;
        const nextInterval = nextLadderInterval(fc.intervalDays, rating);
        return {
          ...fc,
          intervalDays: nextInterval,
          nextReviewDate: addDaysLocal(today, nextInterval),
          lastReviewedAt: now,
        };
      }),
    }));
  },

  updateProject: (projectId, patch) => {
    get().commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
  },

  setProjectStatus: (projectId, status) => {
    get().commit((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      let nextState: AppDatabaseState = {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, status, updatedAt: new Date().toISOString() } : p
        ),
      };
      if (status === "Completed" && target) {
        nextState = awardXpIdempotent(
          nextState,
          `project_complete:${projectId}`,
          XP_RULES.PROJECT_COMPLETE,
          `Completed AI Project "${target.title}"`
        );
      }
      return nextState;
    });
  },

  toggleProjectMilestone: (projectId, milestoneId) => {
    get().commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updatedAt: new Date().toISOString(),
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      ),
    }));
  },

  upsertNote: (input) => {
    const now = new Date().toISOString();
    const id = input.id ?? generateId("note");
    const existing = get().data?.notes.find((n) => n.id === id);
    const saved: Note = {
      id,
      title: input.title,
      content: input.content,
      folder: input.folder ?? existing?.folder ?? "General",
      tags: input.tags ?? existing?.tags ?? [],
      linkedTopicIds: input.linkedTopicIds ?? existing?.linkedTopicIds ?? [],
      favorite: input.favorite ?? existing?.favorite ?? false,
      isRevisionNote: input.isRevisionNote ?? existing?.isRevisionNote ?? false,
      attachments: input.attachments ?? existing?.attachments ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    get().commit((prev) => ({
      ...prev,
      notes: existing
        ? prev.notes.map((n) => (n.id === id ? saved : n))
        : [saved, ...prev.notes],
    }));
    return saved;
  },

  deleteNote: (noteId) => {
    get().commit((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  },

  updatePaper: (paperId, patch) => {
    get().commit((prev) => ({
      ...prev,
      researchPapers: prev.researchPapers.map((p) =>
        p.id === paperId ? { ...p, ...patch } : p
      ),
    }));
  },

  setPaperStatus: (paperId, status) => {
    get().commit((prev) => {
      const target = prev.researchPapers.find((p) => p.id === paperId);
      let nextState: AppDatabaseState = {
        ...prev,
        researchPapers: prev.researchPapers.map((p) =>
          p.id === paperId ? { ...p, status } : p
        ),
      };
      if ((status === "Understood" || status === "Implemented") && target) {
        nextState = awardXpIdempotent(
          nextState,
          `paper_complete:${paperId}`,
          XP_RULES.PAPER_COMPLETE,
          `Mastered research paper "${target.title}"`
        );
      }
      return nextState;
    });
  },

  addPaper: (paper) => {
    get().commit((prev) => ({
      ...prev,
      researchPapers: [{ ...paper, id: generateId("paper") }, ...prev.researchPapers],
    }));
  },

  addResource: (resource) => {
    get().commit((prev) => ({
      ...prev,
      resources: [{ ...resource, id: generateId("res") }, ...prev.resources],
    }));
  },

  updateResource: (id, patch) => {
    get().commit((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  },

  updateFormula: (id, patch) => {
    get().commit((prev) => ({
      ...prev,
      formulas: prev.formulas.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  },

  updateProfile: (patch) => {
    get().commit((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  },

  updateSettings: (patch) => {
    get().commit((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  },

  importBackup: async (incoming) => {
    await repository.save(incoming);
    const loaded = await repository.load(createInitialDatabaseState);
    set({ data: loaded });
  },

  resetAllProgress: async () => {
    const fresh = await repository.reset(createInitialDatabaseState);
    set({ data: fresh });
  },
}));
