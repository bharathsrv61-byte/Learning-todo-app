"use client";

import React, { useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { toLocalDateKey } from "@/lib/utils";
import { Bot, Send, Sparkles } from "lucide-react";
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
import { MarkdownRenderer } from "@/components/common/MarkdownRenderer";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  mode?: string;
  content: string;
}

export default function AiMentorPage() {
  const data = useAppStore((s) => s.data);
  const [selectedTopicId, setSelectedTopicId] = useState("m4-multi-head-attention");
  const [language, setLanguage] = useState<"English" | "Tamil" | "Tanglish">("English");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);

  const contextSummary = useMemo(() => {
    if (!data) return { completedCount: 0, totalCount: 0, weakTopics: [], dueRevisions: 0 };
    const today = toLocalDateKey();
    const weakTopics = data.topics
      .filter(
        (t) =>
          t.status === "Needs Revision" ||
          (t.confidenceRating !== null && t.confidenceRating <= 2)
      )
      .map((t) => t.title);
    return {
      completedCount: data.topics.filter((t) => t.status === "Completed").length,
      totalCount: data.topics.length,
      weakTopics,
      dueRevisions: data.revisions.filter((r) => r.nextReviewDate <= today).length,
    };
  }, [data]);

  if (!data) return null;

  const selectedTopic =
    data.topics.find((t) => t.id === selectedTopicId) ?? data.topics[0];

  const askMentor = async (action: string, customPrompt?: string) => {
    const label = customPrompt || `${action}: ${selectedTopic.title}`;
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", content: label },
    ]);
    setLoading(true);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          prompt: customPrompt,
          topicTitle: selectedTopic.title,
          topicDescription: selectedTopic.description,
          language,
          provider: data.settings.aiProvider,
          ollamaModel: data.settings.ollamaModel,
          contextSummary,
        }),
      });
      const json = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          mode: json.mode,
          content: json.reply ?? "No response.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: "assistant",
          mode: "error",
          content: "Could not reach /api/mentor. Try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-5 w-5 text-[#8B5CF6]" /> My AI Mentor
          </h1>
          <p className="text-xs text-muted">
            Supports Gemini, OpenAI, Local Ollama (server-side API keys) & 100% offline rule-based guidance
          </p>
        </div>

        <Badge variant={data.settings.aiProvider === "none" ? "cyan" : "purple"}>
          Provider: {data.settings.aiProvider === "none" ? "Offline Rule-Based" : data.settings.aiProvider}
        </Badge>
      </div>

      {data.settings.aiProvider === "none" && (
        <Card className="border-[#06B6D4]/30 bg-[#06B6D4]/5 p-3.5 text-xs">
          <strong>Local-First Mode Active:</strong> No API key is required for core functionality. To enable live LLM generation, add{" "}
          <code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code> to <code>.env.local</code> (or run Ollama locally) and choose your provider in Settings.
        </Card>
      )}

      {/* Controls & Quick Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Selected Learning Context</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="sm:col-span-2"
            >
              {data.topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.status})
                </option>
              ))}
            </Select>

            <Select
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
            >
              <option value="English">English</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Tanglish">Tanglish</option>
            </Select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={() => askMentor("teach")}>
              <Sparkles className="h-3.5 w-3.5" /> Teach Me This Topic
            </Button>
            <Button size="sm" variant="outline" onClick={() => askMentor("math")}>
              Explain With Mathematics
            </Button>
            <Button size="sm" variant="outline" onClick={() => askMentor("code")}>
              Give Me Practical Code
            </Button>
            <Button size="sm" variant="outline" onClick={() => askMentor("quiz")}>
              Test My Understanding
            </Button>
            <Button size="sm" variant="outline" onClick={() => askMentor("explain_tamil")}>
              Explain in Tamil
            </Button>
            <Button size="sm" variant="outline" onClick={() => askMentor("project")}>
              Give Me a Real-Time Project
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Conversation */}
      <Card className="p-4 space-y-4">
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted">
              Click any quick action above or ask a question about <strong>{selectedTopic.title}</strong>, weak areas, or revision planning.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 ${
                  m.role === "user"
                    ? "border-[#8B5CF6]/40 bg-[#8B5CF6]/10 ml-auto max-w-2xl"
                    : "border-border bg-background/70"
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-[10px] text-muted">
                  <span className="font-semibold uppercase">
                    {m.role === "user" ? "Bharath M" : "My AI Mentor"}
                  </span>
                  {m.mode && <Badge variant="muted">{m.mode}</Badge>}
                </div>
                <MarkdownRenderer content={m.content} />
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!prompt.trim() || loading) return;
            const q = prompt.trim();
            setPrompt("");
            void askMentor("custom", q);
          }}
          className="flex gap-2 border-t border-border pt-3"
        >
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Ask about ${selectedTopic.title}, interview questions, or weak topics...`}
          />
          <Button type="submit" variant="primary" disabled={loading}>
            <Send className="h-4 w-4" />
            {loading ? "Thinking..." : "Send"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
