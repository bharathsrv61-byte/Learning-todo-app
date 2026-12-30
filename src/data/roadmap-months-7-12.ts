import type { RawModuleSpec, RawPhaseSpec, RawTopicSpec } from "./roadmap-months-1-6";
import type { DifficultyLevel, PriorityLevel } from "@/types";

export const PHASES_7_12: RawPhaseSpec[] = [
  {
    id: "phase-7",
    monthNumber: 7,
    title: "Month 7 — Agentic AI Engineering",
    description:
      "Build stateful, tool-using autonomous agents with ReAct, planning, memory, Human-in-the-Loop, guardrails, LangGraph, CrewAI, AutoGen, and Playwright.",
    skillNodeId: "node-agents",
  },
  {
    id: "phase-8",
    monthNumber: 8,
    title: "Month 8 — MCP and Multi-Agent Systems",
    description:
      "Standardize agent-to-tool integration via Model Context Protocol (MCP) and orchestrate multi-agent systems with Supervisor, A2A, and shared memory.",
    skillNodeId: "node-mcp",
  },
  {
    id: "phase-9",
    monthNumber: 9,
    title: "Month 9 — Multimodal AI",
    description:
      "Combine Computer Vision, Document Intelligence (OCR/Docling/LayoutLM), real-time Voice AI (Whisper/VAD/TTS), and Generative Media.",
    skillNodeId: "node-multimodal",
  },
  {
    id: "phase-10",
    monthNumber: 10,
    title: "Month 10 — LLM Fine-Tuning and Model Optimization",
    description:
      "Master SFT, LoRA, QLoRA, DPO, GRPO, quantization, FlashAttention, and high-throughput serving with vLLM and llama.cpp.",
    skillNodeId: "node-finetuning",
  },
  {
    id: "phase-11",
    monthNumber: 11,
    title: "Month 11 — MLOps, LLMOps and Cloud Deployment",
    description:
      "Ship reliable AI systems to production with Docker, Kubernetes, CI/CD, MLflow, Langfuse, Arize Phoenix, cost tracking, and AI Security.",
    skillNodeId: "node-mlops",
  },
  {
    id: "phase-12",
    monthNumber: 12,
    title: "Month 12 — Advanced AI and AI System Design",
    description:
      "Synthesize Reinforcement Learning, exploratory frontier AI research, distributed architectures, and AI SaaS product design for your capstone.",
    skillNodeId: "node-sysdesign",
  },
];

export const MODULES_7_12: RawModuleSpec[] = [
  { id: "mod-m7-agents", phaseId: "phase-7", title: "Agentic AI Engineering" },
  { id: "mod-m8-mcp", phaseId: "phase-8", title: "Model Context Protocol" },
  { id: "mod-m8-multiagent", phaseId: "phase-8", title: "Multi-Agent Systems" },
  { id: "mod-m9-cv", phaseId: "phase-9", title: "Computer Vision" },
  { id: "mod-m9-doc", phaseId: "phase-9", title: "Document Intelligence" },
  { id: "mod-m9-voice", phaseId: "phase-9", title: "Voice AI" },
  { id: "mod-m9-media", phaseId: "phase-9", title: "Generative Media" },
  { id: "mod-m10-ft", phaseId: "phase-10", title: "LLM Fine-Tuning & Optimization" },
  { id: "mod-m11-devops", phaseId: "phase-11", title: "DevOps" },
  { id: "mod-m11-mlops", phaseId: "phase-11", title: "MLOps" },
  { id: "mod-m11-llmops", phaseId: "phase-11", title: "LLMOps" },
  { id: "mod-m11-security", phaseId: "phase-11", title: "AI Security" },
  { id: "mod-m12-sysdesign", phaseId: "phase-12", title: "Advanced AI & System Design" },
];

type TupleSpec = [
  id: string,
  title: string,
  difficulty?: DifficultyLevel,
  priority?: PriorityLevel,
  mins?: number,
  prereqs?: string[],
  tags?: string[],
  isExploratory?: boolean
];

function expand(
  phaseId: string,
  moduleId: string,
  items: TupleSpec[],
  defaultTags: string[]
): RawTopicSpec[] {
  return items.map(
    ([
      id,
      title,
      difficulty = "Intermediate",
      priority = "High",
      mins = 60,
      prereqs = [],
      tags = [],
      isExploratory = false,
    ]) => ({
      id,
      title,
      phaseId,
      moduleId,
      difficulty,
      priority,
      estimatedMinutes: mins,
      prerequisites: prereqs,
      tags: tags.length > 0 ? tags : defaultTags,
      isExploratory,
    })
  );
}

export const TOPICS_7_12: RawTopicSpec[] = [
  // MONTH 7: AGENTIC AI ENGINEERING (30)
  ...expand(
    "phase-7",
    "mod-m7-agents",
    [
      ["m7-ai-agents", "AI Agents", "Intermediate", "Critical", 90, ["m5-tool-calling", "m6-agentic-rag"], ["Agents", "Core"]],
      ["m7-autonomous-agents", "Autonomous Agents", "Intermediate", "High", 60, ["m7-ai-agents"], ["Agents"]],
      ["m7-react", "ReAct Architecture", "Intermediate", "Critical", 75, ["m7-ai-agents"], ["Agents", "Reasoning"]],
      ["m7-planning", "Planning and Execution", "Intermediate", "Critical", 75, ["m7-react"], ["Agents", "Planning"]],
      ["m7-reflection", "Reflection", "Intermediate", "High", 60, ["m7-planning"], ["Agents", "Self-Correction"]],
      ["m7-task-decomp", "Task Decomposition", "Intermediate", "High", 60, ["m7-planning"], ["Agents"]],
      ["m7-tool-selection", "Tool Selection", "Intermediate", "Critical", 60, ["m5-tool-calling", "m7-ai-agents"], ["Agents", "Tools"]],
      ["m7-short-memory", "Short-Term Memory", "Intermediate", "High", 45, ["m5-conv-memory"], ["Agents", "Memory"]],
      ["m7-long-memory", "Long-Term Memory", "Intermediate", "High", 60, ["m6-vector-dbs", "m7-short-memory"], ["Agents", "Memory"]],
      ["m7-persistent-memory", "Persistent Memory", "Intermediate", "High", 60, ["m7-long-memory", "m1-postgresql"], ["Agents", "State"]],
      ["m7-state-mgmt", "State Management", "Intermediate", "Critical", 75, ["m7-persistent-memory"], ["Agents", "State"]],
      ["m7-hitl", "Human-in-the-Loop", "Intermediate", "Critical", 75, ["m7-state-mgmt"], ["Agents", "Safety"]],
      ["m7-error-recovery", "Error Recovery", "Intermediate", "Critical", 60, ["m7-state-mgmt"], ["Agents", "Reliability"]],
      ["m7-agent-guardrails", "Agent Guardrails", "Intermediate", "Critical", 75, ["m5-ai-guardrails", "m7-hitl"], ["Agents", "Safety"]],
      ["m7-agent-eval", "Agent Evaluation", "Advanced", "Critical", 75, ["m5-llm-eval", "m7-react"], ["Agents", "Eval"]],
      ["m7-event-driven", "Event-Driven Agents", "Advanced", "High", 60, ["m7-state-mgmt"], ["Agents", "Architecture"]],
      ["m7-workflow-orch", "Workflow Orchestration", "Intermediate", "High", 75, ["m7-planning"], ["Agents", "Orchestration"]],
      ["m7-computer-use", "Computer Use Agents", "Advanced", "Medium", 60, ["m7-tool-selection"], ["Agents", "Automation"]],
      ["m7-browser-agents", "Browser Automation Agents", "Intermediate", "High", 60, ["m7-playwright"], ["Agents", "Browser"]],
      ["m7-multi-step-reasoning", "Multi-Step Reasoning", "Intermediate", "High", 60, ["m7-react"], ["Agents", "Reasoning"]],
      ["m7-decision-making", "Agent Decision Making", "Intermediate", "High", 60, ["m7-multi-step-reasoning"], ["Agents"]],
      ["m7-tool-validation", "Tool Execution Validation", "Intermediate", "Critical", 60, ["m7-agent-guardrails"], ["Agents", "Safety"]],
      ["m7-langgraph", "LangGraph", "Intermediate", "Critical", 120, ["m7-state-mgmt", "m6-langchain"], ["Framework", "Agents"]],
      ["m7-crewai", "CrewAI", "Intermediate", "High", 75, ["m7-ai-agents"], ["Framework", "Agents"]],
      ["m7-autogen", "AutoGen", "Intermediate", "Medium", 75, ["m7-ai-agents"], ["Framework", "Agents"]],
      ["m7-openai-agents-sdk", "OpenAI Agents SDK", "Intermediate", "High", 60, ["m5-openai-api", "m7-ai-agents"], ["SDK", "Agents"]],
      ["m7-google-adk", "Google ADK", "Intermediate", "High", 60, ["m5-gemini-api", "m7-ai-agents"], ["SDK", "Agents"]],
      ["m7-pydantic-ai", "PydanticAI", "Intermediate", "Critical", 75, ["m1-pydantic", "m7-ai-agents"], ["Framework", "Agents"]],
      ["m7-n8n", "n8n", "Beginner", "Medium", 60, [], ["Automation", "No-Code"]],
      ["m7-playwright", "Playwright", "Intermediate", "High", 75, ["m1-async-await"], ["Automation", "Testing"]],
    ],
    ["Agentic AI"]
  ),

  // MONTH 8: MCP (14) + MULTI-AGENT SYSTEMS (13)
  ...expand(
    "phase-8",
    "mod-m8-mcp",
    [
      ["m8-mcp-architecture", "MCP Architecture", "Intermediate", "Critical", 90, ["m7-tool-selection"], ["MCP", "Protocol"]],
      ["m8-mcp-host", "MCP Host", "Intermediate", "High", 45, ["m8-mcp-architecture"], ["MCP"]],
      ["m8-mcp-client", "MCP Client", "Intermediate", "High", 60, ["m8-mcp-host"], ["MCP"]],
      ["m8-mcp-server", "MCP Server", "Intermediate", "Critical", 75, ["m8-mcp-architecture"], ["MCP"]],
      ["m8-mcp-tools", "MCP Tools", "Intermediate", "Critical", 60, ["m8-mcp-server"], ["MCP", "Tools"]],
      ["m8-mcp-resources", "MCP Resources", "Intermediate", "High", 60, ["m8-mcp-server"], ["MCP", "Resources"]],
      ["m8-mcp-prompts", "MCP Prompts", "Intermediate", "Medium", 45, ["m8-mcp-server"], ["MCP", "Prompts"]],
      ["m8-local-mcp", "Local MCP Server", "Intermediate", "High", 60, ["m8-mcp-tools"], ["MCP", "stdio"]],
      ["m8-remote-mcp", "Remote MCP Server", "Advanced", "High", 75, ["m8-local-mcp"], ["MCP", "HTTP"]],
      ["m8-mcp-auth", "Authentication", "Advanced", "Critical", 60, ["m8-remote-mcp"], ["MCP", "Security"]],
      ["m8-mcp-authz", "Authorization", "Advanced", "Critical", 60, ["m8-mcp-auth"], ["MCP", "Security"]],
      ["m8-custom-mcp", "Custom MCP Server Development", "Intermediate", "Critical", 90, ["m8-mcp-tools", "m8-mcp-resources"], ["MCP", "Build"]],
      ["m8-mcp-db", "MCP Database Integration", "Intermediate", "High", 75, ["m8-custom-mcp", "m1-postgresql"], ["MCP", "Database"]],
      ["m8-mcp-api", "MCP API Integration", "Intermediate", "High", 75, ["m8-custom-mcp", "m1-rest-api"], ["MCP", "API"]],
    ],
    ["MCP"]
  ),

  ...expand(
    "phase-8",
    "mod-m8-multiagent",
    [
      ["m8-supervisor-agent", "Supervisor Agent", "Intermediate", "Critical", 75, ["m7-langgraph"], ["Multi-Agent"]],
      ["m8-worker-agents", "Worker Agents", "Intermediate", "Critical", 60, ["m8-supervisor-agent"], ["Multi-Agent"]],
      ["m8-a2a-comm", "Agent-to-Agent Communication", "Advanced", "High", 75, ["m8-worker-agents"], ["Multi-Agent"]],
      ["m8-a2a-protocol", "A2A Protocol", "Advanced", "High", 60, ["m8-a2a-comm"], ["Multi-Agent", "Protocol"]],
      ["m8-shared-memory", "Shared Memory", "Advanced", "High", 60, ["m7-persistent-memory"], ["Multi-Agent", "Memory"]],
      ["m8-agent-delegation", "Agent Delegation", "Intermediate", "High", 60, ["m8-supervisor-agent"], ["Multi-Agent"]],
      ["m8-parallel-exec", "Parallel Execution", "Intermediate", "High", 60, ["m1-asyncio", "m8-worker-agents"], ["Multi-Agent", "Performance"]],
      ["m8-seq-exec", "Sequential Execution", "Beginner", "High", 45, ["m8-worker-agents"], ["Multi-Agent"]],
      ["m8-agent-coord", "Agent Coordination", "Advanced", "High", 75, ["m8-a2a-comm", "m8-shared-memory"], ["Multi-Agent"]],
      ["m8-conflict-res", "Conflict Resolution", "Advanced", "Medium", 60, ["m8-agent-coord"], ["Multi-Agent"]],
      ["m8-agent-monitoring", "Agent Monitoring", "Intermediate", "High", 60, ["m7-agent-eval"], ["Multi-Agent", "Observability"]],
      ["m8-multiagent-eval", "Multi-Agent Evaluation", "Advanced", "High", 75, ["m8-agent-monitoring"], ["Multi-Agent", "Eval"]],
      ["m8-collab-patterns", "Agent Collaboration Patterns", "Advanced", "High", 75, ["m8-supervisor-agent", "m8-a2a-comm"], ["Multi-Agent", "Patterns"]],
    ],
    ["Multi-Agent"]
  ),

  // MONTH 9: MULTIMODAL AI (8 + 9 + 8 + 6 = 31)
  ...expand(
    "phase-9",
    "mod-m9-cv",
    [
      ["m9-opencv", "OpenCV", "Beginner", "High", 75, ["m2-numpy"], ["Computer Vision"]],
      ["m9-yolo", "YOLO", "Intermediate", "High", 75, ["m3-cnn", "m9-object-detection"], ["Computer Vision"]],
      ["m9-object-detection", "Object Detection", "Intermediate", "High", 60, ["m3-cnn"], ["Computer Vision"]],
      ["m9-segmentation", "Image Segmentation", "Intermediate", "Medium", 60, ["m3-cnn"], ["Computer Vision"]],
      ["m9-vit", "Vision Transformers", "Advanced", "High", 75, ["m4-transformer-arch", "m3-cnn"], ["Computer Vision", "Transformers"]],
      ["m9-clip", "CLIP", "Intermediate", "High", 60, ["m9-vit", "m4-sentence-embeddings"], ["Multimodal"]],
      ["m9-sam", "Segment Anything Model", "Intermediate", "Medium", 60, ["m9-segmentation", "m9-vit"], ["Computer Vision"]],
      ["m9-vlm", "Vision Language Models", "Advanced", "Critical", 90, ["m9-clip", "m4-gpt"], ["Multimodal", "VLM"]],
    ],
    ["Computer Vision"]
  ),

  ...expand(
    "phase-9",
    "mod-m9-doc",
    [
      ["m9-ocr", "OCR", "Beginner", "High", 60, ["m9-opencv"], ["Document AI"]],
      ["m9-paddleocr", "PaddleOCR", "Intermediate", "High", 60, ["m9-ocr"], ["Document AI"]],
      ["m9-tesseract", "Tesseract", "Beginner", "Medium", 45, ["m9-ocr"], ["Document AI"]],
      ["m9-layoutlm", "LayoutLM", "Advanced", "Medium", 60, ["m4-bert", "m9-ocr"], ["Document AI"]],
      ["m9-docling", "Docling", "Intermediate", "Critical", 75, ["m6-pdf-extraction", "m9-ocr"], ["Document AI", "RAG"]],
      ["m9-table-extraction", "Table Extraction", "Intermediate", "High", 60, ["m9-docling"], ["Document AI"]],
      ["m9-handwriting", "Handwriting Recognition", "Intermediate", "Medium", 60, ["m9-ocr", "m9-vlm"], ["Document AI"]],
      ["m9-doc-layout", "Document Layout Understanding", "Intermediate", "High", 60, ["m9-docling"], ["Document AI"]],
      ["m9-field-mapping", "Intelligent Field Mapping", "Intermediate", "High", 60, ["m9-doc-layout", "m5-structured-outputs"], ["Document AI"]],
    ],
    ["Document Intelligence"]
  ),

  ...expand(
    "phase-9",
    "mod-m9-voice",
    [
      ["m9-stt", "Speech-to-Text", "Intermediate", "Critical", 60, ["m3-pytorch"], ["Voice AI"]],
      ["m9-tts", "Text-to-Speech", "Intermediate", "High", 60, [], ["Voice AI"]],
      ["m9-whisper", "Whisper", "Intermediate", "Critical", 75, ["m9-stt", "m4-transformer-arch"], ["Voice AI", "Multilingual"]],
      ["m9-vad", "Voice Activity Detection", "Intermediate", "High", 45, ["m9-stt"], ["Voice AI"]],
      ["m9-diarization", "Speaker Diarization", "Advanced", "Medium", 60, ["m9-whisper"], ["Voice AI"]],
      ["m9-realtime-voice", "Real-Time Voice Agents", "Advanced", "Critical", 90, ["m9-whisper", "m9-tts", "m9-vad"], ["Voice AI", "Agents"]],
      ["m9-voice-to-action", "Voice-to-Action Automation", "Intermediate", "High", 75, ["m9-realtime-voice", "m7-tool-selection"], ["Voice AI", "Automation"]],
      ["m9-speech-translation", "Speech Translation", "Intermediate", "High", 60, ["m9-whisper"], ["Voice AI", "Tamil"]],
    ],
    ["Voice AI"]
  ),

  ...expand(
    "phase-9",
    "mod-m9-media",
    [
      ["m9-stable-diffusion", "Stable Diffusion", "Intermediate", "Medium", 75, ["m3-diffusion", "m9-clip"], ["Generative Media"]],
      ["m9-dit", "Diffusion Transformers", "Advanced", "Medium", 75, ["m9-stable-diffusion", "m4-transformer-arch"], ["Generative Media"]],
      ["m9-image-gen", "Image Generation", "Beginner", "Medium", 45, ["m9-stable-diffusion"], ["Generative Media"]],
      ["m9-image-editing", "Image Editing", "Intermediate", "Medium", 45, ["m9-image-gen"], ["Generative Media"]],
      ["m9-video-understanding", "Video Understanding", "Advanced", "Medium", 60, ["m9-vlm"], ["Generative Media"]],
      ["m9-video-gen", "Video Generation Fundamentals", "Advanced", "Low", 60, ["m9-dit"], ["Generative Media"], true],
    ],
    ["Generative Media"]
  ),

  // MONTH 10: LLM FINE-TUNING AND MODEL OPTIMIZATION (33)
  ...expand(
    "phase-10",
    "mod-m10-ft",
    [
      ["m10-pretraining", "Pretraining Fundamentals", "Intermediate", "High", 75, ["m4-ex-train-slm"], ["Fine-Tuning", "LLM"]],
      ["m10-continued-pretraining", "Continued Pretraining", "Advanced", "High", 75, ["m10-pretraining"], ["Fine-Tuning"]],
      ["m10-sft", "Supervised Fine-Tuning", "Intermediate", "Critical", 90, ["m3-hf-fundamentals", "m4-gpt"], ["Fine-Tuning"]],
      ["m10-instruction-tuning", "Instruction Tuning", "Intermediate", "Critical", 75, ["m10-sft"], ["Fine-Tuning"]],
      ["m10-peft", "Parameter Efficient Fine-Tuning", "Intermediate", "Critical", 60, ["m10-sft"], ["Fine-Tuning", "PEFT"]],
      ["m10-lora", "LoRA", "Intermediate", "Critical", 90, ["m10-peft", "m1-matrix-multiplication"], ["Fine-Tuning", "PEFT"]],
      ["m10-qlora", "QLoRA", "Advanced", "Critical", 90, ["m10-lora", "m10-int4"], ["Fine-Tuning", "Quantization"]],
      ["m10-rlhf", "RLHF", "Advanced", "High", 90, ["m10-instruction-tuning", "m1-kl-divergence"], ["Alignment"]],
      ["m10-dpo", "Direct Preference Optimization", "Advanced", "Critical", 90, ["m10-rlhf"], ["Alignment"]],
      ["m10-grpo", "GRPO", "Advanced", "High", 75, ["m10-dpo"], ["Alignment", "Reasoning"]],
      ["m10-distillation", "Knowledge Distillation", "Advanced", "High", 75, ["m1-kl-divergence", "m10-sft"], ["Optimization"]],
      ["m10-synthetic-data", "Synthetic Data Generation", "Intermediate", "Critical", 75, ["m5-structured-outputs"], ["Data", "Fine-Tuning"]],
      ["m10-dataset-curation", "Dataset Curation", "Intermediate", "Critical", 75, ["m10-sft"], ["Data", "Fine-Tuning"]],
      ["m10-quantization", "Quantization", "Intermediate", "Critical", 75, ["m3-tensor-ops"], ["Optimization", "Inference"]],
      ["m10-int8", "INT8", "Intermediate", "High", 45, ["m10-quantization"], ["Quantization"]],
      ["m10-int4", "INT4", "Advanced", "High", 60, ["m10-int8"], ["Quantization"]],
      ["m10-pruning", "Pruning", "Advanced", "Medium", 60, ["m10-quantization"], ["Optimization"]],
      ["m10-mixed-precision", "Mixed Precision Training", "Intermediate", "High", 60, ["m3-gpu-computing"], ["Training", "GPU"]],
      ["m10-grad-checkpointing", "Gradient Checkpointing", "Intermediate", "High", 45, ["m3-training-loops"], ["Training", "Memory"]],
      ["m10-flash-attention", "FlashAttention", "Advanced", "High", 75, ["m4-scaled-dot-attention", "m3-cuda"], ["Optimization", "Attention"]],
      ["m10-model-compression", "Model Compression", "Intermediate", "High", 60, ["m10-quantization", "m10-distillation"], ["Optimization"]],
      ["m10-gpu-mem-opt", "GPU Memory Optimization", "Advanced", "Critical", 75, ["m10-mixed-precision", "m10-grad-checkpointing"], ["GPU", "Memory"]],
      ["m10-continuous-batching", "Continuous Batching", "Advanced", "High", 60, ["m4-kv-cache"], ["Serving", "Inference"]],
      ["m10-hf-transformers", "Hugging Face Transformers", "Intermediate", "Critical", 75, ["m3-hf-fundamentals"], ["Library"]],
      ["m10-hf-datasets", "Hugging Face Datasets", "Beginner", "High", 45, ["m10-hf-transformers"], ["Library"]],
      ["m10-lib-peft", "PEFT", "Intermediate", "Critical", 60, ["m10-lora"], ["Library"]],
      ["m10-trl", "TRL", "Intermediate", "Critical", 75, ["m10-sft", "m10-dpo"], ["Library"]],
      ["m10-unsloth", "Unsloth", "Intermediate", "High", 60, ["m10-qlora"], ["Library"]],
      ["m10-accelerate", "Accelerate", "Intermediate", "High", 60, ["m10-mixed-precision"], ["Library"]],
      ["m10-deepspeed", "DeepSpeed", "Advanced", "Medium", 75, ["m10-gpu-mem-opt"], ["Distributed"]],
      ["m10-vllm", "vLLM", "Intermediate", "Critical", 75, ["m10-continuous-batching"], ["Serving"]],
      ["m10-llamacpp", "llama.cpp", "Intermediate", "High", 60, ["m10-int4"], ["Serving", "Local"]],
      ["m10-ft-eval", "Fine-Tuning Evaluation", "Intermediate", "Critical", 75, ["m5-llm-eval", "m10-sft"], ["Evaluation"]],
    ],
    ["Fine-Tuning"]
  ),

  // MONTH 11: MLOPS, LLMOPS AND CLOUD DEPLOYMENT (13 + 8 + 12 + 8 = 41)
  ...expand(
    "phase-11",
    "mod-m11-devops",
    [
      ["m11-docker", "Docker", "Beginner", "Critical", 90, ["m1-linux-commands"], ["DevOps", "Containers"]],
      ["m11-docker-compose", "Docker Compose", "Beginner", "Critical", 60, ["m11-docker"], ["DevOps", "Containers"]],
      ["m11-k8s", "Kubernetes Fundamentals", "Intermediate", "High", 90, ["m11-docker-compose"], ["DevOps", "K8s"]],
      ["m11-github-actions", "GitHub Actions", "Intermediate", "High", 60, ["m1-git-github"], ["CI/CD"]],
      ["m11-cicd", "CI/CD", "Intermediate", "Critical", 60, ["m11-github-actions", "m1-unit-testing"], ["CI/CD"]],
      ["m11-aws", "AWS", "Intermediate", "High", 90, ["m11-docker"], ["Cloud"]],
      ["m11-azure", "Microsoft Azure", "Intermediate", "Medium", 60, ["m11-docker"], ["Cloud"]],
      ["m11-gcp", "Google Cloud", "Intermediate", "High", 60, ["m11-docker"], ["Cloud"]],
      ["m11-nginx", "Nginx", "Intermediate", "Medium", 45, ["m1-rest-api"], ["Networking"]],
      ["m11-redis", "Redis", "Intermediate", "High", 60, ["m5-semantic-caching"], ["Caching", "Infra"]],
      ["m11-queues", "Message Queues", "Intermediate", "High", 60, ["m11-redis"], ["Infra", "Async"]],
      ["m11-postgres-ops", "PostgreSQL", "Intermediate", "High", 60, ["m1-postgresql"], ["Database", "Ops"]],
      ["m11-api-gateway", "API Gateway", "Intermediate", "High", 60, ["m11-nginx"], ["Infra", "API"]],
    ],
    ["DevOps"]
  ),

  ...expand(
    "phase-11",
    "mod-m11-mlops",
    [
      ["m11-mlflow", "MLflow", "Intermediate", "High", 60, ["m3-checkpoints"], ["MLOps"]],
      ["m11-dvc", "DVC", "Intermediate", "Medium", 45, ["m1-git-github"], ["MLOps"]],
      ["m11-exp-tracking", "Experiment Tracking", "Beginner", "High", 45, ["m11-mlflow"], ["MLOps"]],
      ["m11-model-registry", "Model Registry", "Intermediate", "High", 45, ["m11-mlflow"], ["MLOps"]],
      ["m11-model-versioning", "Model Versioning", "Intermediate", "High", 45, ["m11-model-registry"], ["MLOps"]],
      ["m11-data-drift", "Data Drift", "Intermediate", "High", 60, ["m1-kl-divergence"], ["MLOps", "Monitoring"]],
      ["m11-model-monitoring", "Model Monitoring", "Intermediate", "High", 60, ["m11-data-drift"], ["MLOps"]],
      ["m11-auto-retraining", "Automated Retraining", "Advanced", "Medium", 60, ["m11-cicd", "m11-model-monitoring"], ["MLOps"]],
    ],
    ["MLOps"]
  ),

  ...expand(
    "phase-11",
    "mod-m11-llmops",
    [
      ["m11-langsmith", "LangSmith", "Intermediate", "High", 60, ["m7-langgraph"], ["LLMOps"]],
      ["m11-langfuse", "Langfuse", "Intermediate", "Critical", 75, ["m5-litellm"], ["LLMOps", "Open Source"]],
      ["m11-arize-phoenix", "Arize Phoenix", "Intermediate", "High", 60, ["m6-rag-eval"], ["LLMOps"]],
      ["m11-prompt-versioning", "Prompt Versioning", "Intermediate", "High", 45, ["m5-prompt-versioning"], ["LLMOps"]],
      ["m11-token-monitoring", "Token Usage Monitoring", "Beginner", "Critical", 45, ["m5-cost-optimization"], ["LLMOps"]],
      ["m11-latency-monitoring", "Latency Monitoring", "Intermediate", "High", 45, ["m11-langfuse"], ["LLMOps"]],
      ["m11-cost-monitoring", "Cost Monitoring", "Intermediate", "Critical", 45, ["m11-token-monitoring"], ["LLMOps"]],
      ["m11-ai-observability", "AI Observability", "Intermediate", "Critical", 75, ["m11-langfuse", "m11-arize-phoenix"], ["LLMOps"]],
      ["m11-auto-eval", "Automated Evaluation", "Intermediate", "Critical", 75, ["m5-llm-eval", "m11-cicd"], ["LLMOps"]],
      ["m11-hallucination-test", "Hallucination Testing", "Intermediate", "Critical", 60, ["m6-citation-verification"], ["LLMOps"]],
      ["m11-model-fallback", "Model Fallback", "Intermediate", "High", 45, ["m5-model-routing"], ["LLMOps", "Reliability"]],
      ["m11-regression-test", "Regression Testing", "Intermediate", "High", 60, ["m11-auto-eval"], ["LLMOps", "Testing"]],
    ],
    ["LLMOps"]
  ),

  ...expand(
    "phase-11",
    "mod-m11-security",
    [
      ["m11-prompt-injection", "Prompt Injection Prevention", "Intermediate", "Critical", 75, ["m5-ai-guardrails"], ["Security"]],
      ["m11-data-privacy", "Data Privacy", "Intermediate", "Critical", 60, [], ["Security", "Compliance"]],
      ["m11-pii-masking", "Sensitive Data Masking", "Intermediate", "Critical", 60, ["m11-data-privacy"], ["Security"]],
      ["m11-rbac", "Role-Based Access Control", "Intermediate", "Critical", 60, ["m6-acl-retrieval"], ["Security"]],
      ["m11-tool-permissions", "Tool Permissions", "Intermediate", "Critical", 60, ["m7-tool-validation", "m11-rbac"], ["Security", "Agents"]],
      ["m11-output-validation", "Output Validation", "Intermediate", "High", 60, ["m5-structured-outputs"], ["Security"]],
      ["m11-audit-logs", "Audit Logs", "Intermediate", "High", 45, ["m1-postgresql"], ["Security", "Governance"]],
      ["m11-secure-agent-exec", "Secure Agent Execution", "Advanced", "Critical", 75, ["m11-tool-permissions", "m11-docker"], ["Security", "Agents"]],
    ],
    ["AI Security"]
  ),

  // MONTH 12: ADVANCED AI AND AI SYSTEM DESIGN (27)
  ...expand(
    "phase-12",
    "mod-m12-sysdesign",
    [
      ["m12-rl", "Reinforcement Learning", "Advanced", "High", 90, ["m1-probability"], ["RL", "Theory"]],
      ["m12-q-learning", "Q-Learning", "Advanced", "Medium", 60, ["m12-rl"], ["RL"]],
      ["m12-dqn", "Deep Q Networks", "Advanced", "Medium", 75, ["m12-q-learning", "m3-pytorch"], ["RL"]],
      ["m12-policy-gradients", "Policy Gradients", "Advanced", "High", 75, ["m12-rl", "m10-rlhf"], ["RL"]],
      ["m12-neuro-symbolic", "Neuro-Symbolic AI", "Exploratory", "Low", 60, ["m6-knowledge-graphs"], ["Exploratory", "Research"], true],
      ["m12-knowledge-graphs", "Knowledge Graphs", "Advanced", "High", 75, ["m6-knowledge-graphs"], ["Graphs", "System Design"]],
      ["m12-gnn", "Graph Neural Networks", "Advanced", "Medium", 75, ["m3-pytorch", "m12-knowledge-graphs"], ["Graphs", "DL"]],
      ["m12-federated-learning", "Federated Learning", "Exploratory", "Low", 60, ["m11-data-privacy"], ["Exploratory", "Research"], true],
      ["m12-edge-ai", "Edge AI", "Intermediate", "Medium", 60, ["m10-quantization"], ["Deployment", "Edge"]],
      ["m12-tinyml", "TinyML", "Exploratory", "Low", 60, ["m12-edge-ai"], ["Exploratory", "Edge"], true],
      ["m12-world-models", "World Models", "Exploratory", "Low", 75, ["m12-rl", "m9-video-gen"], ["Exploratory", "Research"], true],
      ["m12-embodied-ai", "Embodied AI", "Exploratory", "Low", 60, ["m12-world-models"], ["Exploratory", "Robotics"], true],
      ["m12-physical-ai", "Physical AI", "Exploratory", "Low", 60, ["m12-embodied-ai"], ["Exploratory", "Robotics"], true],
      ["m12-continual-learning", "Continual Learning", "Exploratory", "Low", 60, ["m10-sft"], ["Exploratory", "Research"], true],
      ["m12-causal-ai", "Causal AI", "Exploratory", "Medium", 75, ["m1-statistics"], ["Exploratory", "Research"], true],
      ["m12-synthetic-data", "Synthetic Data", "Intermediate", "High", 60, ["m10-synthetic-data"], ["Data"]],
      ["m12-ai-reasoning", "AI Reasoning", "Advanced", "Critical", 75, ["m7-multi-step-reasoning", "m10-grpo"], ["Reasoning"]],
      ["m12-test-time-compute", "Test-Time Compute", "Advanced", "High", 75, ["m12-ai-reasoning"], ["Reasoning", "Scaling"]],
      ["m12-slm", "Small Language Models", "Intermediate", "High", 60, ["m10-distillation", "m10-llamacpp"], ["SLM", "Efficiency"]],
      ["m12-distributed-ai", "Distributed AI Systems", "Advanced", "High", 90, ["m11-k8s", "m10-deepspeed"], ["System Design"]],
      ["m12-ai-system-design", "AI System Design", "Advanced", "Critical", 120, ["m6-rag", "m8-collab-patterns", "m11-ai-observability"], ["System Design", "Interviews"]],
      ["m12-scalable-arch", "Scalable AI Architecture", "Advanced", "Critical", 90, ["m12-ai-system-design", "m11-queues"], ["System Design"]],
      ["m12-ai-evaluation", "AI Evaluation", "Advanced", "Critical", 75, ["m11-auto-eval", "m7-agent-eval"], ["Evaluation"]],
      ["m12-ai-product-dev", "AI Product Development", "Intermediate", "Critical", 75, ["m5-context-eng"], ["Product"]],
      ["m12-ai-saas-arch", "AI SaaS Architecture", "Advanced", "Critical", 90, ["m12-scalable-arch", "m11-rbac"], ["SaaS", "Capstone"]],
      ["m12-ai-business-model", "AI Business Model Design", "Intermediate", "High", 60, ["m12-ai-product-dev"], ["Product", "Strategy"]],
      ["m12-paper-impl", "AI Research Paper Implementation", "Advanced", "High", 120, ["m3-pytorch", "m4-transformer-arch"], ["Research", "Implementation"]],
    ],
    ["System Design"]
  ),
];
