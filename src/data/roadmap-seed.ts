import type {
  AppDatabaseState,
  AssessmentQuestion,
  Module,
  Phase,
  Subtask,
  Topic,
} from "@/types";
import { addDaysLocal, toLocalDateKey } from "@/lib/utils";
import { MODULES_1_6, PHASES_1_6, TOPICS_1_6, type RawTopicSpec } from "./roadmap-months-1-6";
import { MODULES_7_12, PHASES_7_12, TOPICS_7_12 } from "./roadmap-months-7-12";
import { LESSONS_SEED } from "./lessons-seed";
import { PROJECTS_SEED } from "./projects-seed";
import { PAPERS_SEED } from "./papers-seed";
import { RESOURCES_SEED } from "./resources-seed";
import { FORMULAS_SEED } from "./math-seed";

export const SUBTASK_TEMPLATES = [
  "Understand the concept",
  "Understand the internal working",
  "Learn the mathematics where applicable",
  "Study the architecture where applicable",
  "Complete a coding or practical exercise",
  "Identify a real-world use case",
  "Practice interview questions",
  "Write personal notes",
  "Complete a self-assessment",
  "Schedule revision",
] as const;

export function createDefaultSubtasks(topicId: string): Subtask[] {
  return SUBTASK_TEMPLATES.map((title, idx) => ({
    id: `${topicId}-sub-${idx + 1}`,
    topicId,
    title,
    completed: false,
    orderIndex: idx,
  }));
}

function buildDefaultAssessment(spec: RawTopicSpec): AssessmentQuestion[] {
  const tagsLabel = spec.tags.slice(0, 2).join(" & ") || "AI Engineering";
  return [
    {
      id: `${spec.id}-q1`,
      question: `What is the primary engineering purpose of ${spec.title} within ${tagsLabel}?`,
      options: [
        `To solve core ${tagsLabel.toLowerCase()} problems reliably and efficiently in production workflows`,
        "To replace version control systems and container registries",
        "To bypass evaluation, testing, and input validation entirely",
        "Only for static HTML presentation without computation",
      ],
      correctIndex: 0,
      explanation: `${spec.title} is a core building block in ${tagsLabel} used to design reliable, measurable AI systems.`,
    },
    {
      id: `${spec.id}-q2`,
      question: `Which habit best verifies mastery of ${spec.title}?`,
      options: [
        "Reading the name once without writing code or notes",
        "Implementing a practical exercise, verifying edge cases, and explaining trade-offs",
        "Skipping prerequisites and avoiding self-assessment",
        "Hardcoding outputs without testing",
      ],
      correctIndex: 1,
      explanation: `True mastery of ${spec.title} requires hands-on implementation, edge-case validation, and clear architectural trade-off reasoning.`,
    },
  ];
}

function buildTopicDescription(spec: RawTopicSpec, phaseTitle: string): string {
  if (spec.description) return spec.description;
  const lesson = LESSONS_SEED[spec.id];
  if (lesson) return lesson.whatIsIt;
  if (spec.isExploratory) {
    return `Exploratory frontier topic in ${phaseTitle}: ${spec.title}. Investigate current research directions, theoretical foundations, and prototype applicability beyond core production stacks.`;
  }
  return `Core ${spec.tags[0] ?? "AI"} competency in ${phaseTitle}. Master the principles, internal mechanics, practical trade-offs, and production implementation patterns of ${spec.title}.`;
}

function buildLearningObjective(spec: RawTopicSpec): string {
  if (spec.learningObjective) return spec.learningObjective;
  const lesson = LESSONS_SEED[spec.id];
  if (lesson) return lesson.whyUsed;
  return `Explain how ${spec.title} works internally, implement a clean working example, identify failure modes, and apply it to real-world ${spec.tags[0] ?? "AI"} systems.`;
}

function buildPracticalExercise(spec: RawTopicSpec): string {
  if (spec.practicalExercise) return spec.practicalExercise;
  const lesson = LESSONS_SEED[spec.id];
  if (lesson) return lesson.practicalAssignment;
  return `Build a reproducible Python/code lab demonstrating ${spec.title}, include boundary-case validation tests, and document key architectural trade-offs in your notes.`;
}

export function buildSeedPhases(): Phase[] {
  return [...PHASES_1_6, ...PHASES_7_12].map((p, index) => ({
    ...p,
    orderIndex: index,
  }));
}

export function buildSeedModules(): Module[] {
  return [...MODULES_1_6, ...MODULES_7_12].map((m, index) => ({
    ...m,
    orderIndex: index,
  }));
}

export function buildSeedTopics(): Topic[] {
  const phases = buildSeedPhases();
  const phaseMap = new Map(phases.map((p) => [p.id, p]));
  const rawTopics = [...TOPICS_1_6, ...TOPICS_7_12];
  const now = new Date().toISOString();

  return rawTopics.map((spec, index) => {
    const phaseTitle = phaseMap.get(spec.phaseId)?.title ?? "AI Mastery 365";
    const lesson = LESSONS_SEED[spec.id];
    return {
      id: spec.id,
      phaseId: spec.phaseId,
      moduleId: spec.moduleId,
      title: spec.title,
      description: buildTopicDescription(spec, phaseTitle),
      learningObjective: buildLearningObjective(spec),
      difficulty: spec.difficulty,
      priority: spec.priority,
      estimatedMinutes: spec.estimatedMinutes,
      actualMinutes: 0,
      status: "Not Started",
      startDate: null,
      dueDate: null,
      completionDate: null,
      prerequisites: spec.prerequisites,
      notes: "",
      resourceLinks: [],
      practicalExercise: buildPracticalExercise(spec),
      exerciseCompleted: false,
      githubRepoUrl: "",
      confidenceRating: null,
      revisionDate: null,
      tags: spec.tags,
      bookmarked: false,
      attachments: [],
      subtasks: createDefaultSubtasks(spec.id),
      assessmentQuestions: buildDefaultAssessment(spec),
      assessmentScore: null,
      lesson,
      isExploratory: spec.isExploratory ?? false,
      isCustom: false,
      orderIndex: index,
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function createInitialDatabaseState(): AppDatabaseState {
  const today = toLocalDateKey(new Date());
  const targetCompletion = addDaysLocal(today, 365);

  return {
    schemaVersion: 1,
    profile: {
      name: "Bharath M",
      targetRole: "Full Stack AI Engineer",
      specialization: "Agentic AI and Generative AI",
      learningDurationDays: 365,
      dailyTargetMinutes: 180,
      startDate: today,
      targetCompletionDate: targetCompletion,
      timezone: "Asia/Kolkata",
      preferredLanguage: "English",
    },
    settings: {
      theme: "dark",
      sidebarCollapsed: false,
      studySlots: [
        {
          id: "slot-1",
          label: "AI Mathematics",
          startTime: "07:00",
          endTime: "07:30",
          focusArea: "Math",
        },
        {
          id: "slot-2",
          label: "New AI Concepts",
          startTime: "07:30",
          endTime: "08:00",
          focusArea: "Concepts",
        },
        {
          id: "slot-3",
          label: "Practical Coding",
          startTime: "20:00",
          endTime: "21:00",
          focusArea: "Coding",
        },
        {
          id: "slot-4",
          label: "Real-Time Project Development",
          startTime: "21:00",
          endTime: "22:00",
          focusArea: "Project",
        },
      ],
      holidays: [],
      notificationsEnabled: true,
      soundEnabled: true,
      aiProvider: "none",
      ollamaModel: "llama3.2",
      supabaseSyncEnabled: false,
    },
    phases: buildSeedPhases(),
    modules: buildSeedModules(),
    topics: buildSeedTopics(),
    dailyPlans: [],
    studySessions: [],
    projects: PROJECTS_SEED,
    notes: [],
    resources: RESOURCES_SEED,
    researchPapers: PAPERS_SEED,
    revisions: [],
    flashcards: [],
    formulas: FORMULAS_SEED,
    unlockedAchievements: [],
    xpTransactions: [],
    activityLogs: [],
  };
}
