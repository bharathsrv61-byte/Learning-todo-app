"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { formatDuration, generateId, toLocalDateKey } from "@/lib/utils";
import {
  Bell,
  Coffee,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";

type TimerMode = "25m" | "50m" | "90m" | "custom" | "stopwatch" | "break";

interface PersistedTimer {
  sessionId: string;
  mode: TimerMode;
  targetSeconds: number;
  running: boolean;
  startedAtMs: number | null;
  accumulatedSeconds: number;
  topicId: string;
  recorded: boolean;
}

const TIMER_STORAGE_KEY = "ai_mastery_365_timer_v1";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // ignore audio block
  }
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function FocusTimerContent() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get("topicId") ?? "";
  const { data, logStudySession, updateSettings } = useAppStore();

  const [customMinutes, setCustomMinutes] = useState(45);
  const [fullscreen, setFullscreen] = useState(false);
  const [manualMinutes, setManualMinutes] = useState(30);
  const [manualTopicId, setManualTopicId] = useState("");
  const [manualNotes, setManualNotes] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [timer, setTimer] = useState<PersistedTimer>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(TIMER_STORAGE_KEY);
        if (raw) return JSON.parse(raw) as PersistedTimer;
      } catch {
        // ignore
      }
    }
    return {
      sessionId: generateId("focus"),
      mode: "25m",
      targetSeconds: 25 * 60,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
      topicId: initialTopic,
      recorded: false,
    };
  });

  const [nowMs, setNowMs] = useState(() => Date.now());
  const completionTriggeredRef = useRef(false);

  // Sync persisted timer state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // ignore
    }
  }, [timer]);

  // Apply topicId query param if timer is idle
  useEffect(() => {
    if (initialTopic && !timer.running && timer.accumulatedSeconds === 0) {
      setTimer((t) => ({ ...t, topicId: initialTopic }));
    }
  }, [initialTopic, timer.running, timer.accumulatedSeconds]);

  // Accurate wall-clock tick every 500ms
  useEffect(() => {
    if (!timer.running) return;
    const id = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, [timer.running]);

  const elapsedSeconds = useMemo(() => {
    if (!timer.running || !timer.startedAtMs) return timer.accumulatedSeconds;
    return timer.accumulatedSeconds + Math.floor((nowMs - timer.startedAtMs) / 1000);
  }, [timer, nowMs]);

  const displaySeconds =
    timer.mode === "stopwatch"
      ? elapsedSeconds
      : Math.max(0, timer.targetSeconds - elapsedSeconds);

  // Auto-complete countdown timer accurately even after tab wake-up
  useEffect(() => {
    if (
      timer.running &&
      timer.mode !== "stopwatch" &&
      elapsedSeconds >= timer.targetSeconds &&
      !timer.recorded &&
      !completionTriggeredRef.current
    ) {
      completionTriggeredRef.current = true;
      const mins = Math.max(1, Math.round(timer.targetSeconds / 60));
      const topicObj = data?.topics.find((t) => t.id === timer.topicId);

      if (timer.mode !== "break") {
        logStudySession({
          id: timer.sessionId,
          topicId: timer.topicId || null,
          topicTitle: topicObj?.title,
          mode: timer.mode,
          durationMinutes: mins,
          date: toLocalDateKey(),
          startedAt: new Date(Date.now() - timer.targetSeconds * 1000).toISOString(),
          endedAt: new Date().toISOString(),
          notes: "Completed via Focus Timer",
        });
        setStatusMessage(`Focus session completed! Logged ${mins}m.`);
      } else {
        setStatusMessage("Break timer finished! Ready for your next focus block.");
      }

      if (data?.settings.soundEnabled) playChime();
      if (
        data?.settings.notificationsEnabled &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        new Notification("AI Mastery 365 Focus Timer", {
          body:
            timer.mode === "break"
              ? "Break complete. Time to resume deep work!"
              : `Logged ${mins} minutes of focused study.`,
        });
      }

      setTimer((prev) => ({
        ...prev,
        running: false,
        startedAtMs: null,
        accumulatedSeconds: prev.targetSeconds,
        recorded: true,
      }));
    }
  }, [elapsedSeconds, timer, data, logStudySession]);

  if (!data) return null;

  const selectMode = (mode: TimerMode, minutesOverride?: number) => {
    completionTriggeredRef.current = false;
    const mins =
      mode === "25m"
        ? 25
        : mode === "50m"
          ? 50
          : mode === "90m"
            ? 90
            : mode === "break"
              ? 5
              : mode === "custom"
                ? minutesOverride ?? customMinutes
                : 0;
    setTimer({
      sessionId: generateId("focus"),
      mode,
      targetSeconds: mins * 60,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
      topicId: timer.topicId,
      recorded: false,
    });
    setStatusMessage(null);
  };

  const handleStartOrResume = () => {
    completionTriggeredRef.current = false;
    setNowMs(Date.now());
    setTimer((prev) => ({
      ...prev,
      running: true,
      startedAtMs: Date.now(),
    }));
  };

  const handlePause = () => {
    const now = Date.now();
    setTimer((prev) => ({
      ...prev,
      running: false,
      accumulatedSeconds:
        prev.accumulatedSeconds +
        (prev.startedAtMs ? Math.floor((now - prev.startedAtMs) / 1000) : 0),
      startedAtMs: null,
    }));
  };

  const handleReset = () => {
    completionTriggeredRef.current = false;
    setTimer((prev) => ({
      ...prev,
      sessionId: generateId("focus"),
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
      recorded: false,
    }));
    setStatusMessage(null);
  };

  const handleSaveElapsed = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    if (elapsedSeconds < 30) {
      setStatusMessage("Log at least 30 seconds before saving a session.");
      return;
    }
    const topicObj = data.topics.find((t) => t.id === timer.topicId);
    const saved = logStudySession({
      id: timer.sessionId,
      topicId: timer.topicId || null,
      topicTitle: topicObj?.title,
      mode: timer.mode === "break" ? "custom" : timer.mode,
      durationMinutes: mins,
      date: toLocalDateKey(),
      startedAt: new Date(Date.now() - elapsedSeconds * 1000).toISOString(),
      endedAt: new Date().toISOString(),
      notes: "Saved from Focus Timer",
    });
    if (saved) {
      setStatusMessage(`Saved ${mins}m session${topicObj ? ` for ${topicObj.title}` : ""}.`);
      handleReset();
    } else {
      setStatusMessage("This session was already logged (duplicate prevented).");
    }
  };

  const handleManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualMinutes <= 0) return;
    const topicObj = data.topics.find((t) => t.id === manualTopicId);
    logStudySession({
      topicId: manualTopicId || null,
      topicTitle: topicObj?.title,
      mode: "manual",
      durationMinutes: Number(manualMinutes),
      date: toLocalDateKey(),
      startedAt: new Date(Date.now() - manualMinutes * 60000).toISOString(),
      endedAt: new Date().toISOString(),
      notes: manualNotes.trim() || "Manual study entry",
    });
    setManualNotes("");
    setStatusMessage(`Manually logged ${manualMinutes}m.`);
  };

  const requestNotifications = async () => {
    if (typeof Notification !== "undefined") {
      const perm = await Notification.requestPermission();
      updateSettings({ notificationsEnabled: perm === "granted" });
    }
  };

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background p-6 space-y-6"
          : "space-y-6"
      }
    >
      <div className="flex w-full items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Focus Timer</h1>
          <p className="text-xs text-muted">
            Timestamp-synced Pomodoro, Deep Work & Stopwatch · Accurate across tab switches & reloads
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={requestNotifications}>
            <Bell className="h-3.5 w-3.5" /> Notify
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateSettings({ soundEnabled: !data.settings.soundEnabled })}
            aria-label="Toggle reminder sound"
          >
            {data.settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setFullscreen((f) => !f)}>
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-6 flex flex-col items-center justify-center space-y-6">
          {/* Mode Selector */}
          <div className="flex flex-wrap justify-center gap-2">
            {(
              [
                ["25m", "25m Pomodoro"],
                ["50m", "50m Deep Work"],
                ["90m", "90m Focus"],
                ["stopwatch", "Stopwatch"],
                ["break", "5m Break"],
              ] as const
            ).map(([m, label]) => (
              <Button
                key={m}
                size="sm"
                variant={timer.mode === m ? "primary" : "outline"}
                onClick={() => selectMode(m)}
              >
                {m === "break" && <Coffee className="h-3.5 w-3.5" />}
                {label}
              </Button>
            ))}

            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                min={1}
                max={240}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value))}
                className="h-8 w-16 text-xs text-center"
              />
              <Button
                size="sm"
                variant={timer.mode === "custom" ? "primary" : "outline"}
                onClick={() => selectMode("custom", customMinutes)}
              >
                Custom
              </Button>
            </div>
          </div>

          {/* Clock Display */}
          <div className="text-center space-y-2">
            <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-foreground">
              {formatClock(displaySeconds)}
            </div>
            <div className="text-xs text-muted">
              {timer.mode === "stopwatch"
                ? "Elapsed study time"
                : timer.mode === "break"
                  ? "Recovery break"
                  : `Target: ${Math.round(timer.targetSeconds / 60)} minutes`}
            </div>
          </div>

          {/* Topic Association */}
          <div className="w-full max-w-md">
            <Select
              aria-label="Associate focus timer with topic"
              value={timer.topicId}
              onChange={(e) => setTimer((t) => ({ ...t, topicId: e.target.value }))}
              className="w-full"
            >
              <option value="">General AI Study (No specific topic)</option>
              {data.topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-3">
            {!timer.running ? (
              <Button size="lg" variant="primary" onClick={handleStartOrResume}>
                <Play className="h-4 w-4" />{" "}
                {timer.accumulatedSeconds > 0 ? "Resume" : "Start Focus"}
              </Button>
            ) : (
              <Button size="lg" variant="secondary" onClick={handlePause}>
                <Pause className="h-4 w-4" /> Pause
              </Button>
            )}

            <Button size="lg" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>

            {timer.mode !== "break" && elapsedSeconds >= 30 && !timer.recorded && (
              <Button size="lg" variant="outline" onClick={handleSaveElapsed}>
                <Save className="h-4 w-4" /> Log Session ({Math.max(1, Math.round(elapsedSeconds / 60))}m)
              </Button>
            )}
          </div>

          {statusMessage && (
            <Badge variant="success" className="text-xs py-1 px-3">
              {statusMessage}
            </Badge>
          )}
        </Card>

        {/* Manual Entry & Session History */}
        {!fullscreen && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Log Study Time Manually</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleManualLog} className="space-y-2.5">
                  <Select
                    value={manualTopicId}
                    onChange={(e) => setManualTopicId(e.target.value)}
                    className="w-full text-xs"
                  >
                    <option value="">General Study</option>
                    {data.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="number"
                    min={1}
                    max={600}
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(Number(e.target.value))}
                    placeholder="Minutes"
                  />
                  <Input
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    placeholder="What did you practice?"
                  />
                  <Button type="submit" size="sm" variant="primary" className="w-full">
                    <Plus className="h-3.5 w-3.5" /> Add Study Entry
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Focus Sessions ({data.studySessions.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-72 overflow-y-auto">
                {data.studySessions.length === 0 ? (
                  <p className="text-xs text-muted">No sessions logged yet.</p>
                ) : (
                  data.studySessions.slice(0, 12).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">
                          {s.topicTitle ?? "General Study"}
                        </div>
                        <div className="text-[11px] text-muted">
                          {s.date} · {s.mode}
                        </div>
                      </div>
                      <Badge variant="cyan">{formatDuration(s.durationMinutes)}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FocusTimerPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-muted">Loading Focus Timer...</div>}>
      <FocusTimerContent />
    </Suspense>
  );
}
