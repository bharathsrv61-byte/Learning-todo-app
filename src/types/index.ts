export type TopicStatus =
  | "Not Started"
  | "In Progress"
  | "Completed"
  | "Needs Revision"
  | "Paused"
  | "Skipped";

export type DifficultyLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "Exploratory";

export type PriorityLevel = "Low" | "Medium" | "High" | "Critical";

export type ProjectStatus =
  | "Idea"
  | "Research"
  | "Planning"
  | "Development"
  | "Testing"
  | "Deployment"
  | "Completed";

export type PaperStatus =
  | "Want to Read"
  | "Reading"
  | "Understood"
  | "Implementing"
  | "Implemented";

export type ResourceCategory =
  | "Documentation"
  | "YouTube"
  | "Courses"
  | "Research Papers"
  | "GitHub Repositories"
  | "Blogs"
  | "Books"
  | "Practice Platforms";

export type RevisionRating = "Again" | "Hard" | "Good" | "Easy";

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  topicId: string;
  title: string;
  completed: boolean;
  orderIndex: number;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicLesson {
  whatIsIt: string;
  whyUsed: string;
  internalWorking: string;
  mathFormula?: string;
  stepByStep: string[];
  mermaidDiagram?: string;
  pythonImplementation: string;
  realWorldUseCases: string[];
  advantagesAndLimitations: {
    advantages: string[];
    limitations: string[];
  };
  commonMistakes: string[];
  interviewQuestions: { question: string; answer: string }[];
  practicalAssignment: string;
  videoUrl?: string;
}

export interface Topic {
  id: string;
  phaseId: string;
  moduleId: string;
  title: string;
  description: string;
  learningObjective: string;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  estimatedMinutes: number;
  actualMinutes: number;
  status: TopicStatus;
  startDate: string | null;
  dueDate: string | null;
  completionDate: string | null;
  prerequisites: string[]; // topic IDs
  notes: string;
  resourceLinks: ResourceLink[];
  practicalExercise: string;
  exerciseCompleted: boolean;
  githubRepoUrl: string;
  confidenceRating: number | null; // 1..5
  revisionDate: string | null;
  tags: string[];
  bookmarked: boolean;
  attachments: AttachmentItem[];
  subtasks: Subtask[];
  assessmentQuestions: AssessmentQuestion[];
  assessmentScore: number | null;
  lesson?: TopicLesson;
  isExploratory?: boolean;
  isCustom?: boolean;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  phaseId: string;
  title: string;
  orderIndex: number;
}

export interface Phase {
  id: string;
  monthNumber: number;
  title: string;
  description: string;
  skillNodeId: string;
  orderIndex: number;
  isCustom?: boolean;
}

export interface StudySlot {
  id: string;
  label: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  focusArea: "Math" | "Concepts" | "Coding" | "Project" | "Revision";
}

export interface DailyPlanItem {
  id: string;
  date: string; // YYYY-MM-DD local date
  topicId: string | null;
  slotId: string;
  slotLabel: string;
  startTime: string;
  endTime: string;
  plannedMinutes: number;
  status: "Scheduled" | "Completed" | "Overdue" | "Rescheduled" | "Skipped";
  dayTheme: string;
}

export interface StudySession {
  id: string;
  topicId: string | null;
  topicTitle?: string;
  mode: "25m" | "50m" | "90m" | "custom" | "stopwatch" | "manual";
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  startedAt: string;
  endedAt: string;
  notes: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string | null;
}

export interface Project {
  id: string;
  phaseId: string;
  monthNumber: number;
  title: string;
  problemStatement: string;
  expectedOutcome: string;
  techStack: string[];
  architecture: string;
  requiredSkills: string[];
  featureChecklist: { id: string; label: string; completed: boolean }[];
  milestones: ProjectMilestone[];
  status: ProjectStatus;
  startDate: string | null;
  deadline: string | null;
  githubUrl: string;
  liveDemoUrl: string;
  screenshots: AttachmentItem[];
  documentation: string;
  challengesFaced: string;
  lessonsLearned: string;
  testingResults: string;
  portfolioReady: boolean;
  showInPortfolio: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: string;
  tags: string[];
  linkedTopicIds: string[];
  favorite: boolean;
  isRevisionNote: boolean;
  attachments: AttachmentItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  category: ResourceCategory;
  provider: string;
  topicTags: string[];
  rating: number | null;
  bookmarked: boolean;
  completed: boolean;
  notes: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string;
  publicationYear: number;
  arxivUrl: string;
  category: string;
  abstract: string;
  keyContributions: string;
  mathematicalConcepts: string;
  architectureNotes: string;
  implementationNotes: string;
  personalUnderstanding: string;
  status: PaperStatus;
  githubImplementationUrl: string;
}

export interface RevisionItem {
  id: string;
  topicId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedAt: string | null;
  lastRating: RevisionRating | null;
  history: { date: string; rating: RevisionRating; intervalDays: number }[];
}

export interface Flashcard {
  id: string;
  topicId: string | null;
  front: string;
  back: string;
  intervalDays: number;
  nextReviewDate: string;
  lastReviewedAt: string | null;
}

export interface MathFormula {
  id: string;
  title: string;
  category: string;
  difficulty: DifficultyLevel;
  latex: string;
  derivation: string;
  solvedExample: string;
  practiceQuestion: string;
  practiceAnswer: string;
  bookmarked: boolean;
  personalNote: string;
  calculatorId?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "Topics" | "Streaks" | "Projects" | "Mastery" | "Hours";
}

export interface UnlockedAchievement {
  achievementId: string;
  unlockedAt: string;
}

export interface XpTransaction {
  id: string;
  sourceKey: string; // idempotent key e.g. "topic_complete:m1-oop"
  amount: number;
  reason: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actionType: string;
  entityId?: string;
  description: string;
  xpDelta: number;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  targetRole: string;
  specialization: string;
  learningDurationDays: number;
  dailyTargetMinutes: number;
  startDate: string; // YYYY-MM-DD
  targetCompletionDate: string; // YYYY-MM-DD
  timezone: string;
  preferredLanguage: "English" | "Tamil" | "Tanglish";
}

export interface UserSettings {
  theme: "dark" | "light";
  sidebarCollapsed: boolean;
  studySlots: StudySlot[];
  holidays: string[]; // YYYY-MM-DD
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  aiProvider: "none" | "gemini" | "openai" | "ollama";
  ollamaModel: string;
  supabaseSyncEnabled: boolean;
}

export interface AppDatabaseState {
  schemaVersion: number;
  profile: UserProfile;
  settings: UserSettings;
  phases: Phase[];
  modules: Module[];
  topics: Topic[];
  dailyPlans: DailyPlanItem[];
  studySessions: StudySession[];
  projects: Project[];
  notes: Note[];
  resources: LearningResource[];
  researchPapers: ResearchPaper[];
  revisions: RevisionItem[];
  flashcards: Flashcard[];
  formulas: MathFormula[];
  unlockedAchievements: UnlockedAchievement[];
  xpTransactions: XpTransaction[];
  activityLogs: ActivityLog[];
}
