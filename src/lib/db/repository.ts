import type { AppDatabaseState } from "@/types";
import { loadLocalState, saveLocalState, clearLocalState } from "./indexeddb";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

/**
 * Non-destructive merge: adds newly seeded curriculum items (phases, modules, topics,
 * projects, papers, resources, formulas) without ever overwriting or deleting existing user progress.
 */
export function mergeWithSeedNonDestructive(
  existing: AppDatabaseState,
  seed: AppDatabaseState
): AppDatabaseState {
  const existingPhaseIds = new Set(existing.phases.map((p) => p.id));
  const existingModuleIds = new Set(existing.modules.map((m) => m.id));
  const existingTopicMap = new Map(existing.topics.map((t) => [t.id, t]));
  const existingProjectIds = new Set(existing.projects.map((p) => p.id));
  const existingPaperIds = new Set(existing.researchPapers.map((p) => p.id));
  const existingResourceIds = new Set(existing.resources.map((r) => r.id));
  const existingFormulaIds = new Set(existing.formulas.map((f) => f.id));

  // Add new seed phases/modules/topics only if missing; enrich missing lesson/assessment metadata on existing topics without touching progress
  const mergedTopics = existing.topics.map((t) => {
    const seeded = seed.topics.find((s) => s.id === t.id);
    if (!seeded) return t;
    return {
      ...t,
      lesson: t.lesson ?? seeded.lesson,
      assessmentQuestions:
        t.assessmentQuestions && t.assessmentQuestions.length > 0
          ? t.assessmentQuestions
          : seeded.assessmentQuestions,
    };
  });

  for (const sTopic of seed.topics) {
    if (!existingTopicMap.has(sTopic.id)) {
      mergedTopics.push(sTopic);
    }
  }

  return {
    ...seed,
    ...existing,
    schemaVersion: seed.schemaVersion,
    profile: { ...seed.profile, ...existing.profile },
    settings: { ...seed.settings, ...existing.settings },
    phases: [...existing.phases, ...seed.phases.filter((p) => !existingPhaseIds.has(p.id))],
    modules: [...existing.modules, ...seed.modules.filter((m) => !existingModuleIds.has(m.id))],
    topics: mergedTopics,
    projects: [...existing.projects, ...seed.projects.filter((p) => !existingProjectIds.has(p.id))],
    researchPapers: [
      ...existing.researchPapers,
      ...seed.researchPapers.filter((p) => !existingPaperIds.has(p.id)),
    ],
    resources: [
      ...existing.resources,
      ...seed.resources.filter((r) => !existingResourceIds.has(r.id)),
    ],
    formulas: [...existing.formulas, ...seed.formulas.filter((f) => !existingFormulaIds.has(f.id))],
  };
}

export interface StorageRepository {
  load(seedFactory: () => AppDatabaseState): Promise<AppDatabaseState>;
  save(state: AppDatabaseState): Promise<void>;
  reset(seedFactory: () => AppDatabaseState): Promise<AppDatabaseState>;
  syncToCloud(state: AppDatabaseState): Promise<{ ok: boolean; message: string }>;
}

export const repository: StorageRepository = {
  async load(seedFactory) {
    const seed = seedFactory();
    const local = await loadLocalState();
    if (!local) {
      await saveLocalState(seed);
      return seed;
    }
    const merged = mergeWithSeedNonDestructive(local, seed);
    if (merged !== local) {
      await saveLocalState(merged);
    }
    return merged;
  },

  async save(state) {
    await saveLocalState(state);
  },

  async reset(seedFactory) {
    await clearLocalState();
    const fresh = seedFactory();
    await saveLocalState(fresh);
    return fresh;
  },

  async syncToCloud(state) {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        message: "Supabase credentials not configured. Running in Local-First IndexedDB mode.",
      };
    }
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, message: "Supabase client unavailable." };
    }
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) {
      return { ok: false, message: "Sign in with Supabase Auth to enable cloud sync." };
    }

    const { error } = await client.from("profiles").upsert({
      id: user.id,
      full_name: state.profile.name,
      target_role: state.profile.targetRole,
      specialization: state.profile.specialization,
      learning_duration_days: state.profile.learningDurationDays,
      daily_target_minutes: state.profile.dailyTargetMinutes,
      start_date: state.profile.startDate,
      target_completion_date: state.profile.targetCompletionDate,
      timezone: state.profile.timezone,
      preferred_language: state.profile.preferredLanguage,
      xp: state.xpTransactions.reduce((sum, tx) => sum + tx.amount, 0),
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return { ok: false, message: `Sync error: ${error.message}` };
    }
    return { ok: true, message: "Profile & learning snapshot synced to Supabase." };
  },
};
