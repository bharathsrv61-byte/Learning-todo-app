# AI Mastery 365

Personal 12-month AI Engineering Learning Management Platform built for **Bharath M** (*Full Stack AI Engineer — Agentic AI & Generative AI*).

## Features
- **Local-First Persistence (Zero API Keys Required):** Powered by IndexedDB + localStorage fallback. Works offline immediately without Supabase or paid AI API keys.
- **Complete 12-Month AI Curriculum (412 Topics):** Every topic from Advanced Python & AI Math through Transformers, GenAI, Advanced RAG, Agentic AI, MCP, Multi-Agent Systems, Multimodal AI, LLM Fine-Tuning, MLOps/LLMOps, and AI System Design—each with 10 subtasks, practical exercises, and self-assessments.
- **Rich Deep-Dive Lessons:** KaTeX formulas, Mermaid architecture diagrams, Python code blocks, interview Q&A, and assignments for Cosine Similarity, Gradient Descent, Self-Attention, Multi-Head Attention, RAG, Agentic AI, and MCP.
- **15-Widget Dynamic Dashboard & 365-Day Heatmap:** All metrics, streaks, insights, and charts computed from actual user activity.
- **Multi-View Task System:** List, Kanban, Calendar, Timeline, and Tree views with drag-and-drop, bulk actions, custom tasks, and custom phases.
- **Automatic 365-Day Daily Planner:** Schedules topics across customizable daily time slots (`Asia/Kolkata`) with overdue detection and smooth rescheduling.
- **Interactive Skill Tree (React Flow):** Connected prerequisite graph with zoom/pan/fit and live node states.
- **AI Mathematics Center:** Formula library + 9 interactive validated calculators (Matrix Multiplication, Dot Product, Cosine Similarity, Softmax, Gradient Descent, Cross Entropy, Attention Score, Scaled Dot-Product Attention, Euclidean Distance).
- **Focus Timer:** Persistent wall-clock Pomodoro (25/50/90m), Custom, Stopwatch, and Break timer accurate across tab switches/reloads.
- **Projects, Research Papers, Resources, Notes, Spaced Repetition, XP/Achievements, AI Mentor & Exports (JSON/CSV/PDF).**

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npm run build
npm run start
```

## Testing & Quality Checks

```bash
npm run typecheck
npm run lint
npm run test
npm run test:e2e
```

## Optional Cloud Sync & Live AI Mentor

Copy `.env.example` to `.env.local` and configure only what you want to enable:
- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then apply `supabase/migrations/001_initial_schema.sql` to your PostgreSQL instance.
- **AI Mentor:** `GEMINI_API_KEY`, `OPENAI_API_KEY`, or run local Ollama (`OLLAMA_BASE_URL`). Keys stay strictly server-side in `/api/mentor`.

## Optional Vercel Deployment

Push to GitHub and import the repository in Vercel (add optional `.env` variables if using Supabase/AI providers).

## Known Scope / Notes
- In Local-First mode, attachments and screenshots are stored in browser IndexedDB (remember to export JSON backups periodically via **Settings → Export Full JSON Backup**).
- Live LLM responses in AI Mentor require a server-side key or local Ollama; without them, the built-in offline rule-based mentor provides structured study guidance.
