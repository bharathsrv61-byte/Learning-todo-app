"use client";

import React, { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import {
  exportDatabaseAsJson,
  exportProgressReportPdf,
  exportTopicsAsCsv,
} from "@/lib/export";
import { repository } from "@/lib/db/repository";
import { isSupabaseConfigured } from "@/lib/db/supabase";
import { generateId } from "@/lib/utils";
import type { AppDatabaseState, StudySlot } from "@/types";
import {
  AlertTriangle,
  Cloud,
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
} from "@/components/ui/primitives";

export default function SettingsPage() {
  const {
    data,
    updateProfile,
    updateSettings,
    importBackup,
    resetAllProgress,
    generateSchedule,
  } = useAppStore();

  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [resetStep1Open, setResetStep1Open] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");

  if (!data) return null;

  const handleRestoreTextBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? "")) as AppDatabaseState;
        if (!parsed.topics || !parsed.phases || !parsed.profile) {
          setBackupMessage("Invalid backup JSON: missing required roadmap/profile fields.");
          return;
        }
        await importBackup(parsed);
        setBackupMessage("Backup restored successfully without losing structure.");
      } catch {
        setBackupMessage("Failed to parse JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  const handleCloudSync = async () => {
    const res = await repository.syncToCloud(data);
    setSyncMessage(res.message);
  };

  const updateSlot = (id: string, patch: Partial<StudySlot>) => {
    updateSettings({
      studySlots: data.settings.studySlots.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    });
  };

  const addSlot = () => {
    updateSettings({
      studySlots: [
        ...data.settings.studySlots,
        {
          id: generateId("slot"),
          label: "Extra Study Block",
          startTime: "18:00",
          endTime: "18:30",
          focusArea: "Revision",
        },
      ],
    });
  };

  const removeSlot = (id: string) => {
    if (data.settings.studySlots.length <= 1) return;
    updateSettings({
      studySlots: data.settings.studySlots.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Settings & Data Management</h1>
        <p className="text-xs text-muted">
          Customize profile, study slots, theme, optional AI/Supabase integration, backups & exports
        </p>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Learner Profile & Targets</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div>
            <label className="text-muted">Full Name</label>
            <Input
              value={data.profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Target Role</label>
            <Input
              value={data.profile.targetRole}
              onChange={(e) => updateProfile({ targetRole: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Specialization</label>
            <Input
              value={data.profile.specialization}
              onChange={(e) => updateProfile({ specialization: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Learning Start Date</label>
            <Input
              type="date"
              value={data.profile.startDate}
              onChange={(e) => updateProfile({ startDate: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Target Completion Date</label>
            <Input
              type="date"
              value={data.profile.targetCompletionDate}
              onChange={(e) => updateProfile({ targetCompletionDate: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Daily Learning Goal (Minutes)</label>
            <Input
              type="number"
              min={15}
              max={720}
              value={data.profile.dailyTargetMinutes}
              onChange={(e) =>
                updateProfile({ dailyTargetMinutes: Math.max(15, Number(e.target.value)) })
              }
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Timezone</label>
            <Input
              value={data.profile.timezone}
              onChange={(e) => updateProfile({ timezone: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-muted">Preferred Learning Language</label>
            <Select
              value={data.profile.preferredLanguage}
              onChange={(e) =>
                updateProfile({
                  preferredLanguage: e.target.value as "English" | "Tamil" | "Tanglish",
                })
              }
              className="mt-1 w-full"
            >
              <option value="English">English</option>
              <option value="Tamil">Tamil</option>
              <option value="Tanglish">Tanglish</option>
            </Select>
          </div>
          <div>
            <label className="text-muted">Theme</label>
            <Select
              value={data.settings.theme}
              onChange={(e) =>
                updateSettings({ theme: e.target.value as "dark" | "light" })
              }
              className="mt-1 w-full"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Study Schedule Slots */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Study Schedule Slots</CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={addSlot}>
              <Plus className="h-3.5 w-3.5" /> Add Slot
            </Button>
            <Button size="sm" variant="primary" onClick={() => generateSchedule()}>
              Apply to 365-Day Plan
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.settings.studySlots.map((slot) => (
            <div
              key={slot.id}
              className="grid grid-cols-1 gap-2 sm:grid-cols-5 items-center rounded-lg border border-border p-2.5"
            >
              <Input
                value={slot.label}
                onChange={(e) => updateSlot(slot.id, { label: e.target.value })}
                className="sm:col-span-2 h-8 text-xs"
              />
              <Input
                type="time"
                value={slot.startTime}
                onChange={(e) => updateSlot(slot.id, { startTime: e.target.value })}
                className="h-8 text-xs"
              />
              <Input
                type="time"
                value={slot.endTime}
                onChange={(e) => updateSlot(slot.id, { endTime: e.target.value })}
                className="h-8 text-xs"
              />
              <div className="flex items-center gap-2">
                <Select
                  value={slot.focusArea}
                  onChange={(e) =>
                    updateSlot(slot.id, {
                      focusArea: e.target.value as StudySlot["focusArea"],
                    })
                  }
                  className="h-8 flex-1 text-xs"
                >
                  <option value="Math">Math</option>
                  <option value="Concepts">Concepts</option>
                  <option value="Coding">Coding</option>
                  <option value="Project">Project</option>
                  <option value="Revision">Revision</option>
                </Select>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeSlot(slot.id)}
                  aria-label="Remove slot"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Provider & Cloud Sync */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Mentor Provider (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p className="text-muted">
              API keys remain strictly server-side in <code>.env.local</code>. Core app features work 100% without keys.
            </p>
            <Select
              value={data.settings.aiProvider}
              onChange={(e) =>
                updateSettings({
                  aiProvider: e.target.value as "none" | "gemini" | "openai" | "ollama",
                })
              }
              className="w-full"
            >
              <option value="none">None (Offline Rule-Based Mentor)</option>
              <option value="gemini">Google Gemini (Server GEMINI_API_KEY)</option>
              <option value="openai">OpenAI (Server OPENAI_API_KEY)</option>
              <option value="ollama">Local Ollama (http://localhost:11434)</option>
            </Select>
            {data.settings.aiProvider === "ollama" && (
              <Input
                value={data.settings.ollamaModel}
                onChange={(e) => updateSettings({ ollamaModel: e.target.value })}
                placeholder="Ollama model (e.g., llama3.2, qwen2.5)"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-[#06B6D4]" /> Cloud Sync (Supabase Optional)
            </CardTitle>
            <Badge variant={isSupabaseConfigured() ? "success" : "muted"}>
              {isSupabaseConfigured() ? "Configured" : "Local-First Mode"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p className="text-muted">
              All data is automatically persisted to browser IndexedDB. Configure{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> & <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable optional cloud backup.
            </p>
            <Button size="sm" variant="outline" onClick={handleCloudSync}>
              Sync Snapshot to Supabase
            </Button>
            {syncMessage && <div className="text-[#06B6D4]">{syncMessage}</div>}
          </CardContent>
        </Card>
      </div>

      {/* Exports & Backup/Restore */}
      <Card>
        <CardHeader>
          <CardTitle>Export, Backup & Restore</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={() => exportDatabaseAsJson(data)}>
              <Download className="h-3.5 w-3.5" /> Export Full JSON Backup
            </Button>
            <Button size="sm" variant="outline" onClick={() => exportTopicsAsCsv(data)}>
              <Download className="h-3.5 w-3.5" /> Export Topics CSV
            </Button>
            <Button size="sm" variant="outline" onClick={() => exportProgressReportPdf(data)}>
              <Download className="h-3.5 w-3.5" /> Export PDF Progress Report
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-card-elevated">
              <Upload className="h-3.5 w-3.5" /> Restore JSON Backup
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleRestoreTextBackup}
              />
            </label>
          </div>
          {backupMessage && <div className="text-xs text-[#22C55E]">{backupMessage}</div>}
        </CardContent>
      </Card>

      {/* Danger Zone: Double-Confirmation Reset */}
      <Card className="border-danger/40 bg-danger/5 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs space-y-0.5">
          <div className="font-semibold text-danger flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" /> Danger Zone — Reset All Progress
          </div>
          <p className="text-muted">
            Clears your completed topics, study sessions, XP, notes, and custom tasks back to initial seed state.
          </p>
        </div>
        <Button size="sm" variant="danger" onClick={() => setResetStep1Open(true)}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
        </Button>
      </Card>

      <Modal
        open={resetStep1Open}
        onClose={() => {
          setResetStep1Open(false);
          setResetConfirmText("");
        }}
        title="Double Confirmation Required"
        description="This will permanently erase all local progress, sessions, XP, and notes. Export a JSON backup first! Type RESET below to confirm."
      >
        <div className="space-y-3">
          <Input
            value={resetConfirmText}
            onChange={(e) => setResetConfirmText(e.target.value)}
            placeholder='Type "RESET" to confirm'
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setResetStep1Open(false);
                setResetConfirmText("");
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={resetConfirmText !== "RESET"}
              onClick={async () => {
                await resetAllProgress();
                setResetStep1Open(false);
                setResetConfirmText("");
              }}
            >
              Permanently Reset All Data
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
