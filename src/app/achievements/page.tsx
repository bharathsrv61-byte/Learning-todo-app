"use client";

import React from "react";
import { useAppStore } from "@/store/useAppStore";
import { ACHIEVEMENTS_SEED, LEARNING_LEVELS } from "@/data/achievements-seed";
import { calculateDashboardMetrics } from "@/lib/calculations";
import { Award, CheckCircle2, Lock, Sparkles, Trophy } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle, ProgressBar } from "@/components/ui/primitives";

export default function AchievementsPage() {
  const data = useAppStore((s) => s.data);
  if (!data) return null;

  const metrics = calculateDashboardMetrics(data);
  const unlockedMap = new Map(
    data.unlockedAchievements.map((u) => [u.achievementId, u.unlockedAt])
  );

  const currMin = metrics.currentLevel.minXp;
  const nextMin = metrics.nextLevelXp ?? currMin;
  const levelProgress =
    metrics.nextLevelXp && nextMin > currMin
      ? Math.min(100, Math.round(((metrics.totalXp - currMin) / (nextMin - currMin)) * 100))
      : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Achievements & XP Milestones</h1>
        <p className="text-xs text-muted">
          Personal learning milestones earned through completed topics, exercises, revisions, projects & papers (idempotent XP)
        </p>
      </div>

      {/* Level Card */}
      <Card className="border-[#8B5CF6]/30 bg-gradient-to-br from-card to-[#8B5CF6]/10 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#8B5CF6]/20 text-[#A78BFA]">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-muted">Current Skill Level</div>
              <div className="text-lg font-bold">
                Level {metrics.currentLevel.level}: {metrics.currentLevel.title}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-[#06B6D4]">{metrics.totalXp} XP</div>
            <div className="text-xs text-muted">
              {metrics.nextLevelXp ? `${metrics.nextLevelXp - metrics.totalXp} XP to next level` : "Peak Milestone Reached"}
            </div>
          </div>
        </div>
        <ProgressBar value={levelProgress} />
      </Card>

      {/* Level Ladder */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {LEARNING_LEVELS.map((lv) => {
          const reached = metrics.totalXp >= lv.minXp;
          return (
            <Card
              key={lv.level}
              className={`p-3 text-xs ${
                reached ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/10" : "opacity-65"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">Lv.{lv.level}</span>
                <span className="font-mono text-[10px] text-muted">{lv.minXp} XP</span>
              </div>
              <div className="mt-1 font-medium truncate">{lv.title}</div>
            </Card>
          );
        })}
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENTS_SEED.map((ach) => {
          const unlockedAt = unlockedMap.get(ach.id);
          return (
            <Card
              key={ach.id}
              className={`p-4 space-y-2 ${
                unlockedAt
                  ? "border-[#22C55E]/40 bg-[#22C55E]/5"
                  : "opacity-75"
              }`}
            >
              <div className="flex items-center justify-between">
                <Badge variant={unlockedAt ? "success" : "muted"}>{ach.category}</Badge>
                {unlockedAt ? (
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                ) : (
                  <Lock className="h-4 w-4 text-muted" />
                )}
              </div>
              <div className="text-sm font-semibold">{ach.title}</div>
              <p className="text-xs text-muted">{ach.description}</p>
              {unlockedAt && (
                <div className="text-[10px] font-mono text-[#22C55E]">
                  Unlocked {new Date(unlockedAt).toLocaleDateString()}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* XP Rules & Recent Transactions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8B5CF6]" /> XP Earning Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs">
            {[
              ["Complete topic", "20 XP"],
              ["Complete coding exercise", "30 XP"],
              ["Complete spaced revision", "10 XP"],
              ["Complete self-assessment", "25 XP"],
              ["Complete roadmap project", "500 XP"],
              ["Master research paper", "50 XP"],
              ["Achieve daily study goal", "25 XP"],
            ].map(([label, xp]) => (
              <div key={label} className="flex justify-between py-1 border-b border-border/50 last:border-0">
                <span className="text-muted">{label}</span>
                <span className="font-mono font-semibold text-[#06B6D4]">{xp}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#06B6D4]" /> XP Transaction Log ({data.xpTransactions.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-60 overflow-y-auto text-xs">
            {data.xpTransactions.length === 0 ? (
              <p className="text-muted">No XP earned yet. Complete your first topic to earn +20 XP!</p>
            ) : (
              data.xpTransactions
                .slice()
                .reverse()
                .slice(0, 20)
                .map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between border-b border-border/40 pb-1.5">
                    <span className="truncate">{tx.reason}</span>
                    <Badge variant="purple">+{tx.amount} XP</Badge>
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
