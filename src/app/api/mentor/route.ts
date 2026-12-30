import { NextRequest, NextResponse } from "next/server";

interface MentorRequestBody {
  action?: string;
  prompt?: string;
  topicTitle?: string;
  topicDescription?: string;
  language?: "English" | "Tamil" | "Tanglish";
  provider?: "none" | "gemini" | "openai" | "ollama";
  ollamaModel?: string;
  contextSummary?: {
    completedCount?: number;
    totalCount?: number;
    weakTopics?: string[];
    dueRevisions?: number;
  };
}

function buildRuleBasedReply(body: MentorRequestBody): string {
  const topic = body.topicTitle || "AI Engineering";
  const lang = body.language || "English";
  const weak = body.contextSummary?.weakTopics ?? [];
  const due = body.contextSummary?.dueRevisions ?? 0;
  const done = body.contextSummary?.completedCount ?? 0;
  const total = body.contextSummary?.totalCount ?? 412;

  if (body.action === "explain_tamil" || lang === "Tamil") {
    return `### ${topic} — தமிழ் விளக்கம் (Offline Rule-Based Mentor)\n\n**${topic}** என்பது நவீன செயற்கை நுண்ணறிவு (AI Engineering) அமைப்புகளில் முக்கியமான அடித்தளக் கருத்தாகும்.\n\n- **எதற்காகப் பயன்படுகிறது?** ${body.topicDescription || "சிக்கலான தரவு மற்றும் மாதிரிகளை நம்பகத்தன்மையுடன் இயக்க உதவுகிறது."}\n- **செயல்முறை படிநிலைகள்:** முதலில் உள்ளீட்டை (Input) புரிந்து கொண்டு, கணித/அமைப்பு விதிகளைப் பயன்படுத்தி, Python மூலம் சிறிய சோதனையுடன் (Unit Test) சரிபார்க்கவும்.\n- **அடுத்த படி:** Topic Detail பக்கத்தில் உள்ள 10 Subtasks மற்றும் Practical Assignment-ஐ முடித்து Confidence மதிப்பீட்டைப் பதிவு செய்யுங்கள்.\n\n*குறிப்பு: Gemini, OpenAI, அல்லது Local Ollama API key-ஐ \`.env.local\`-இல் சேர்த்தால் நேரடி AI உரையாடலையும் பெறலாம்.*`;
  }

  if (lang === "Tanglish") {
    return `### ${topic} — Tanglish Guide (Offline Mentor)\n\n**${topic}** romba mukkiyamana AI Engineering concept.\n\n1. **Core idea:** ${body.topicDescription || "Idhu unga AI pipeline-a clean-aa, scalable-aa work panna help pannum."}\n2. **Eppadi padikkanum?** First intuition purinjukonga -> mathematical intuition check pannunga -> chinna Python script ezhudhi edge cases test pannunga.\n3. **Current Status:** Neenga ippo **${done}/${total}** topics complete pannirukkeenga. ${due > 0 ? `${due} revision topics pending irukku.` : ""}`;
  }

  if (body.action === "math") {
    return `### Mathematical Framing for ${topic}\n\nTo master **${topic}** mathematically:\n1. Identify input/output tensor or vector dimensions ($\\mathbb{R}^{d}$).\n2. Write down the objective/loss function $\\mathcal{L}(\\theta)$ or similarity metric.\n3. Verify edge cases (zero norms, numerical stability like subtracting $\\max(z)$ before $\\exp$, and shape invariants).\n\nTip: Practice inside the **AI Mathematics Learning Center** (/math) using the interactive calculators.`;
  }

  if (body.action === "code") {
    return `### Practical Coding Blueprint for ${topic}\n\n\`\`\`python\n# Structured practice template for ${topic}\nfrom dataclasses import dataclass\n\n@dataclass\nclass ExperimentConfig:\n    topic: str = "${topic}"\n    seed: int = 42\n\ndef run_minimal_prototype(cfg: ExperimentConfig) -> dict:\n    # 1. Prepare deterministic toy input\n    # 2. Implement core mechanism of ${topic}\n    # 3. Assert shape & boundary invariants\n    return {"topic": cfg.topic, "status": "verified"}\n\nif __name__ == "__main__":\n    print(run_minimal_prototype(ExperimentConfig()))\n\`\`\`\n\nRun this with \`pytest\` edge-case checks and commit to your GitHub repo!`;
  }

  if (body.action === "quiz") {
    return `### Quick Understanding Check — ${topic}\n\n1. **Concept:** Can you explain *${topic}* in two plain sentences without buzzwords?\n2. **Internals:** What is its computational or memory bottleneck as input size grows?\n3. **Failure Mode:** What happens on malformed, empty, or out-of-distribution inputs?\n4. **Production:** How would you evaluate and monitor *${topic}* in production?\n\nRate your confidence (1–5) on the Topic Detail page after answering!`;
  }

  if (body.action === "project") {
    return `### Real-Time Mini Project Idea for ${topic}\n\nBuild a focused end-to-end prototype applying **${topic}**:\n- **Input:** Real or synthetic structured dataset\n- **Core Engine:** Clean Python + FastAPI module implementing ${topic}\n- **Evaluation:** Automated benchmark script measuring latency, accuracy, and edge cases\n- **Portfolio:** Document architecture and test results in your Projects workspace.`;
  }

  return `### My AI Mentor — Rule-Based Learning Guidance\n\n**Progress Snapshot:** ${done}/${total} topics completed (${due} revisions due).\n\n${
    weak.length > 0
      ? `**Detected Weak / Needs-Revision Areas:** ${weak.slice(0, 5).join(", ")}. Prioritize reviewing these in the Revision Center before advancing.\n\n`
      : ""
  }**Focus Recommendation for "${topic}":**\n1. Complete the 10-step checklist on the Topic Detail page.\n2. Log at least one 25m or 50m Focus Timer session.\n3. Write personal summary notes and schedule your 1-day spaced repetition review.\n\n> **Optional Live AI Setup:** Set \`GEMINI_API_KEY\`, \`OPENAI_API_KEY\`, or run local \`Ollama\` in \`.env.local\` (server-side only—never exposed to browser) to unlock live LLM responses.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as MentorRequestBody;
    const provider = body.provider ?? "none";

    const systemPrompt = `You are "My AI Mentor", a senior Full Stack & Agentic AI Engineer mentoring Bharath M. Respond clearly in ${
      body.language || "English"
    }. Focus strictly on the selected topic (${body.topicTitle || "AI Roadmap"}) and practical engineering rigor.`;

    const userPrompt =
      body.prompt ||
      `Action: ${body.action || "explain"}. Topic: ${body.topicTitle || "General AI"}. Context: ${
        body.topicDescription || ""
      }`;

    if (provider === "gemini" && process.env.GEMINI_API_KEY) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          }),
        }
      );
      if (resp.ok) {
        const json = await resp.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return NextResponse.json({ mode: "gemini", reply: text });
      }
    }

    if (provider === "openai" && process.env.OPENAI_API_KEY) {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (resp.ok) {
        const json = await resp.json();
        const text = json?.choices?.[0]?.message?.content;
        if (text) return NextResponse.json({ mode: "openai", reply: text });
      }
    }

    if (provider === "ollama") {
      const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
      const model = body.ollamaModel || process.env.OLLAMA_MODEL || "llama3.2";
      try {
        const resp = await fetch(`${baseUrl}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            prompt: `${systemPrompt}\n\n${userPrompt}`,
            stream: false,
          }),
        });
        if (resp.ok) {
          const json = await resp.json();
          if (json?.response) return NextResponse.json({ mode: "ollama", reply: json.response });
        }
      } catch {
        // Fall through to rule-based mentor when Ollama isn't running
      }
    }

    return NextResponse.json({
      mode: "rule-based",
      reply: buildRuleBasedReply(body),
    });
  } catch {
    return NextResponse.json(
      { mode: "rule-based", error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
