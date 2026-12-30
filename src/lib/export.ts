import { jsPDF } from "jspdf";
import type { AppDatabaseState, Note } from "@/types";
import { calculateDashboardMetrics, calculatePhaseProgress } from "./calculations";
import { formatDuration } from "./utils";

function triggerDownload(filename: string, content: string | Blob, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportDatabaseAsJson(state: AppDatabaseState) {
  const filename = `ai-mastery-365-backup-${new Date().toISOString().slice(0, 10)}.json`;
  triggerDownload(filename, JSON.stringify(state, null, 2), "application/json");
}

export function exportTopicsAsCsv(state: AppDatabaseState) {
  const phaseMap = new Map(state.phases.map((p) => [p.id, p.title]));
  const headers = [
    "ID",
    "Phase",
    "Title",
    "Status",
    "Difficulty",
    "Priority",
    "EstimatedMinutes",
    "ActualMinutes",
    "Confidence",
    "ExerciseCompleted",
    "CompletionDate",
    "Tags",
  ];
  const escape = (val: string | number | boolean | null | undefined) => {
    const s = String(val ?? "");
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = state.topics.map((t) =>
    [
      t.id,
      phaseMap.get(t.phaseId) ?? t.phaseId,
      t.title,
      t.status,
      t.difficulty,
      t.priority,
      t.estimatedMinutes,
      t.actualMinutes,
      t.confidenceRating ?? "",
      t.exerciseCompleted,
      t.completionDate ?? "",
      t.tags.join("; "),
    ]
      .map(escape)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  triggerDownload(`ai-mastery-365-topics-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
}

export function exportProgressReportPdf(state: AppDatabaseState) {
  const metrics = calculateDashboardMetrics(state);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  let y = 48;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("AI Mastery 365 — Personal Progress Report", 40, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Learner: ${state.profile.name} | Role: ${state.profile.targetRole} | Generated: ${new Date().toLocaleString()}`,
    40,
    y
  );
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Summary Metrics", 40, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const lines = [
    `Overall Roadmap Completion: ${metrics.overallProgressPercent}% (${metrics.completedTopics}/${metrics.totalActiveTopics} active topics)`,
    `Skill Level: Level ${metrics.currentLevel.level} — ${metrics.currentLevel.title} (${metrics.totalXp} XP)`,
    `Learning Streak: Current ${metrics.currentStreak} days | Longest ${metrics.longestStreak} days`,
    `Total Logged Study Time: ${formatDuration(metrics.totalStudyMinutes)} | Today: ${formatDuration(metrics.todayStudyMinutes)}`,
    `Completed Projects: ${metrics.completedProjects}/${state.projects.length}`,
    `Schedule Status: ${metrics.scheduleStatus} | Estimated Completion: ${metrics.estimatedCompletionDate}`,
  ];
  for (const line of lines) {
    doc.text(line, 44, y);
    y += 15;
  }

  y += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Phase-Wise Progress", 40, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  for (const phase of [...state.phases].sort((a, b) => a.orderIndex - b.orderIndex)) {
    if (y > 760) {
      doc.addPage();
      y = 48;
    }
    const pp = calculatePhaseProgress(phase.id, state.topics);
    doc.text(`${phase.title}: ${pp.percent}% (${pp.completed}/${pp.active})`, 44, y);
    y += 15;
  }

  doc.save(`ai-mastery-365-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportNoteAsMarkdown(note: Note) {
  const md = `# ${note.title}\n\nFolder: ${note.folder} | Tags: ${note.tags.join(", ")}\n\n${note.content}`;
  triggerDownload(
    `${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "note"}.md`,
    md,
    "text/markdown;charset=utf-8"
  );
}

export function exportNoteAsPdf(note: Note) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(note.title, 40, 48);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const split = doc.splitTextToSize(note.content || "", 510);
  let y = 76;
  for (const line of split) {
    if (y > 780) {
      doc.addPage();
      y = 48;
    }
    doc.text(line, 40, y);
    y += 14;
  }
  doc.save(`${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "note"}.pdf`);
}
