import type { DifficultyLevel, PriorityLevel } from "@/types";

export interface RawTopicSpec {
  id: string;
  title: string;
  moduleId: string;
  phaseId: string;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  estimatedMinutes: number;
  prerequisites: string[];
  tags: string[];
  description?: string;
  learningObjective?: string;
  practicalExercise?: string;
  isExploratory?: boolean;
}

export interface RawModuleSpec {
  id: string;
  phaseId: string;
  title: string;
}

export interface RawPhaseSpec {
  id: string;
  monthNumber: number;
  title: string;
  description: string;
  skillNodeId: string;
}

export const PHASES_1_6: RawPhaseSpec[] = [
  {
    id: "phase-1",
    monthNumber: 1,
    title: "Month 1 — Advanced Python and AI Mathematics",
    description:
      "Master production Python engineering, FastAPI backends, SQL/PostgreSQL, and the linear algebra, calculus, probability, and information theory behind AI.",
    skillNodeId: "node-python",
  },
  {
    id: "phase-2",
    monthNumber: 2,
    title: "Month 2 — Advanced Machine Learning",
    description:
      "Build rigorous classical ML pipelines: supervised/unsupervised models, gradient boosting, feature engineering, validation, and explainability.",
    skillNodeId: "node-ml",
  },
  {
    id: "phase-3",
    monthNumber: 3,
    title: "Month 3 — Deep Learning",
    description:
      "Implement neural architectures from scratch and in PyTorch/TensorFlow: CNNs, RNNs, VAEs, GANs, Diffusion, and GPU training loops.",
    skillNodeId: "node-dl",
  },
  {
    id: "phase-4",
    monthNumber: 4,
    title: "Month 4 — Transformers and Large Language Models",
    description:
      "Dissect tokenization, attention mechanisms, RoPE, GQA, MoE, decoding strategies, and modern LLM families—culminating in building Mini GPT.",
    skillNodeId: "node-transformers",
  },
  {
    id: "phase-5",
    monthNumber: 5,
    title: "Month 5 — Generative AI Engineering",
    description:
      "Architect reliable LLM applications using structured outputs, function calling, model routing, semantic caching, guardrails, and evaluation.",
    skillNodeId: "node-genai",
  },
  {
    id: "phase-6",
    monthNumber: 6,
    title: "Month 6 — Advanced RAG Engineering",
    description:
      "Engineer production-grade retrieval pipelines with hybrid search, reranking, GraphRAG, Agentic RAG, pgvector/Qdrant, RBAC, and Ragas evaluation.",
    skillNodeId: "node-rag",
  },
];

export const MODULES_1_6: RawModuleSpec[] = [
  { id: "mod-m1-python", phaseId: "phase-1", title: "Advanced Python" },
  { id: "mod-m1-math", phaseId: "phase-1", title: "AI Mathematics" },
  { id: "mod-m2-ml", phaseId: "phase-2", title: "Advanced Machine Learning" },
  { id: "mod-m3-dl", phaseId: "phase-3", title: "Deep Learning" },
  { id: "mod-m4-llm", phaseId: "phase-4", title: "Transformers and LLMs" },
  { id: "mod-m4-prac", phaseId: "phase-4", title: "Month 4 Practical Exercises" },
  { id: "mod-m5-genai", phaseId: "phase-5", title: "Generative AI Engineering" },
  { id: "mod-m6-rag", phaseId: "phase-6", title: "Advanced RAG Engineering" },
];

type TupleSpec = [
  id: string,
  title: string,
  difficulty?: DifficultyLevel,
  priority?: PriorityLevel,
  mins?: number,
  prereqs?: string[],
  tags?: string[]
];

function expand(
  phaseId: string,
  moduleId: string,
  items: TupleSpec[],
  defaultTags: string[]
): RawTopicSpec[] {
  return items.map(([id, title, difficulty = "Intermediate", priority = "High", mins = 60, prereqs = [], tags = []]) => ({
    id,
    title,
    phaseId,
    moduleId,
    difficulty,
    priority,
    estimatedMinutes: mins,
    prerequisites: prereqs,
    tags: tags.length > 0 ? tags : defaultTags,
  }));
}

export const TOPICS_1_6: RawTopicSpec[] = [
  // MONTH 1: ADVANCED PYTHON (22)
  ...expand(
    "phase-1",
    "mod-m1-python",
    [
      ["m1-oop", "Object-Oriented Programming", "Beginner", "Critical", 90, [], ["Python", "OOP"]],
      ["m1-decorators", "Decorators", "Intermediate", "High", 60, ["m1-oop"], ["Python", "Metaprogramming"]],
      ["m1-generators", "Generators", "Intermediate", "High", 60, ["m1-iterators"], ["Python", "Memory"]],
      ["m1-iterators", "Iterators", "Beginner", "High", 45, ["m1-oop"], ["Python"]],
      ["m1-multithreading", "Multithreading", "Intermediate", "Medium", 75, ["m1-oop"], ["Concurrency", "GIL"]],
      ["m1-multiprocessing", "Multiprocessing", "Intermediate", "Medium", 75, ["m1-multithreading"], ["Concurrency", "CPU"]],
      ["m1-asyncio", "Asyncio", "Intermediate", "Critical", 90, ["m1-generators"], ["Async", "Concurrency"]],
      ["m1-async-await", "Async and Await", "Intermediate", "Critical", 60, ["m1-asyncio"], ["Async", "Python"]],
      ["m1-memory-management", "Memory Management", "Advanced", "Medium", 75, ["m1-oop"], ["Python", "Internals"]],
      ["m1-design-patterns", "Python Design Patterns", "Intermediate", "High", 90, ["m1-oop"], ["Architecture", "OOP"]],
      ["m1-exception-handling", "Exception Handling", "Beginner", "High", 45, [], ["Python", "Reliability"]],
      ["m1-type-hinting", "Type Hinting", "Beginner", "Critical", 45, [], ["Python", "Typing"]],
      ["m1-fastapi", "FastAPI", "Intermediate", "Critical", 90, ["m1-async-await", "m1-pydantic"], ["Backend", "API"]],
      ["m1-rest-api", "REST API Development", "Intermediate", "Critical", 75, ["m1-fastapi"], ["Backend", "HTTP"]],
      ["m1-websockets", "WebSockets", "Intermediate", "High", 60, ["m1-fastapi"], ["Streaming", "Realtime"]],
      ["m1-pydantic", "Pydantic", "Beginner", "Critical", 60, ["m1-type-hinting"], ["Validation", "Schemas"]],
      ["m1-unit-testing", "Unit Testing", "Intermediate", "High", 60, ["m1-exception-handling"], ["Pytest", "Quality"]],
      ["m1-git-github", "Git and GitHub", "Beginner", "Critical", 60, [], ["VCS", "Workflow"]],
      ["m1-linux-commands", "Linux Commands", "Beginner", "High", 60, [], ["CLI", "DevOps"]],
      ["m1-sql", "SQL", "Beginner", "Critical", 90, [], ["Database", "SQL"]],
      ["m1-postgresql", "PostgreSQL", "Intermediate", "Critical", 90, ["m1-sql"], ["Database", "Postgres"]],
      ["m1-dsa", "Data Structures and Algorithms", "Intermediate", "High", 120, ["m1-oop"], ["DSA", "Interviews"]],
    ],
    ["Python"]
  ),

  // MONTH 1: AI MATHEMATICS (22)
  ...expand(
    "phase-1",
    "mod-m1-math",
    [
      ["m1-linear-algebra", "Linear Algebra", "Beginner", "Critical", 90, [], ["Math", "Linear Algebra"]],
      ["m1-vectors", "Vectors", "Beginner", "Critical", 60, ["m1-linear-algebra"], ["Math", "Vectors"]],
      ["m1-matrices", "Matrices", "Beginner", "Critical", 60, ["m1-vectors"], ["Math", "Matrices"]],
      ["m1-matrix-multiplication", "Matrix Multiplication", "Beginner", "Critical", 60, ["m1-matrices"], ["Math", "Matrices"]],
      ["m1-eigenvalues", "Eigenvalues and Eigenvectors", "Intermediate", "High", 75, ["m1-matrix-multiplication"], ["Math", "Linear Algebra"]],
      ["m1-calculus", "Calculus", "Beginner", "Critical", 75, [], ["Math", "Calculus"]],
      ["m1-partial-derivatives", "Partial Derivatives", "Intermediate", "Critical", 60, ["m1-calculus"], ["Math", "Calculus"]],
      ["m1-chain-rule", "Chain Rule", "Intermediate", "Critical", 60, ["m1-partial-derivatives"], ["Math", "Backprop"]],
      ["m1-probability", "Probability", "Beginner", "Critical", 75, [], ["Math", "Probability"]],
      ["m1-statistics", "Statistics", "Beginner", "Critical", 75, ["m1-probability"], ["Math", "Statistics"]],
      ["m1-prob-distributions", "Probability Distributions", "Intermediate", "High", 60, ["m1-probability"], ["Math", "Statistics"]],
      ["m1-gradient-descent", "Gradient Descent", "Intermediate", "Critical", 75, ["m1-partial-derivatives", "m1-chain-rule"], ["Math", "Optimization"]],
      ["m1-cosine-similarity", "Cosine Similarity", "Beginner", "Critical", 60, ["m1-vectors", "m1-dot-product"], ["Math", "Embeddings"]],
      ["m1-euclidean-distance", "Euclidean Distance", "Beginner", "High", 45, ["m1-vectors"], ["Math", "Geometry"]],
      ["m1-dot-product", "Dot Product", "Beginner", "Critical", 45, ["m1-vectors"], ["Math", "Linear Algebra"]],
      ["m1-softmax", "Softmax", "Intermediate", "Critical", 60, ["m1-probability"], ["Math", "Deep Learning"]],
      ["m1-cross-entropy", "Cross Entropy", "Intermediate", "Critical", 60, ["m1-softmax", "m1-entropy"], ["Math", "Loss"]],
      ["m1-backpropagation", "Backpropagation", "Intermediate", "Critical", 90, ["m1-chain-rule", "m1-gradient-descent"], ["Math", "Deep Learning"]],
      ["m1-info-theory", "Information Theory", "Intermediate", "Medium", 60, ["m1-probability"], ["Math", "Information Theory"]],
      ["m1-entropy", "Entropy", "Intermediate", "High", 60, ["m1-info-theory"], ["Math", "Information Theory"]],
      ["m1-kl-divergence", "KL Divergence", "Advanced", "High", 75, ["m1-entropy"], ["Math", "Alignment"]],
      ["m1-optimization-techniques", "Optimization Techniques", "Intermediate", "High", 75, ["m1-gradient-descent"], ["Math", "Optimization"]],
    ],
    ["AI Math"]
  ),

  // MONTH 2: ADVANCED MACHINE LEARNING (37)
  ...expand(
    "phase-2",
    "mod-m2-ml",
    [
      ["m2-linear-regression", "Linear Regression", "Beginner", "Critical", 60, ["m1-gradient-descent", "m1-matrix-multiplication"], ["ML", "Regression"]],
      ["m2-logistic-regression", "Logistic Regression", "Beginner", "Critical", 60, ["m2-linear-regression", "m1-cross-entropy"], ["ML", "Classification"]],
      ["m2-decision-trees", "Decision Trees", "Beginner", "High", 60, ["m1-entropy"], ["ML", "Trees"]],
      ["m2-random-forest", "Random Forest", "Intermediate", "Critical", 60, ["m2-decision-trees"], ["ML", "Ensembles"]],
      ["m2-svm", "Support Vector Machine", "Intermediate", "Medium", 75, ["m1-dot-product"], ["ML", "Classification"]],
      ["m2-knn", "K-Nearest Neighbors", "Beginner", "Medium", 45, ["m1-euclidean-distance"], ["ML", "Instance"]],
      ["m2-naive-bayes", "Naive Bayes", "Beginner", "Medium", 60, ["m1-probability"], ["ML", "Probabilistic"]],
      ["m2-kmeans", "K-Means Clustering", "Beginner", "High", 60, ["m1-euclidean-distance"], ["ML", "Unsupervised"]],
      ["m2-dbscan", "DBSCAN", "Intermediate", "Medium", 60, ["m2-kmeans"], ["ML", "Clustering"]],
      ["m2-gmm", "Gaussian Mixture Models", "Advanced", "Medium", 75, ["m1-prob-distributions", "m2-kmeans"], ["ML", "Unsupervised"]],
      ["m2-xgboost", "XGBoost", "Intermediate", "Critical", 75, ["m2-decision-trees"], ["ML", "Boosting"]],
      ["m2-lightgbm", "LightGBM", "Intermediate", "High", 60, ["m2-xgboost"], ["ML", "Boosting"]],
      ["m2-catboost", "CatBoost", "Intermediate", "High", 60, ["m2-xgboost"], ["ML", "Boosting"]],
      ["m2-pca", "Principal Component Analysis", "Intermediate", "High", 75, ["m1-eigenvalues"], ["ML", "Dimensionality"]],
      ["m2-isolation-forest", "Isolation Forest", "Intermediate", "High", 60, ["m2-decision-trees"], ["ML", "Anomaly"]],
      ["m2-time-series", "Time Series Forecasting", "Intermediate", "High", 90, ["m1-statistics"], ["ML", "Forecasting"]],
      ["m2-recsys", "Recommendation Systems", "Intermediate", "High", 75, ["m1-cosine-similarity"], ["ML", "RecSys"]],
      ["m2-feature-engineering", "Feature Engineering", "Intermediate", "Critical", 75, ["m2-pandas"], ["ML", "Data"]],
      ["m2-feature-selection", "Feature Selection", "Intermediate", "High", 60, ["m2-feature-engineering"], ["ML", "Data"]],
      ["m2-hpo", "Hyperparameter Optimization", "Intermediate", "High", 60, ["m2-cross-validation"], ["ML", "Tuning"]],
      ["m2-cross-validation", "Cross Validation", "Beginner", "Critical", 60, ["m2-bias-variance"], ["ML", "Evaluation"]],
      ["m2-data-leakage", "Data Leakage", "Intermediate", "Critical", 45, ["m2-cross-validation"], ["ML", "Pitfalls"]],
      ["m2-bias-variance", "Bias and Variance", "Intermediate", "Critical", 60, ["m1-statistics"], ["ML", "Theory"]],
      ["m2-overfitting", "Overfitting and Underfitting", "Beginner", "Critical", 45, ["m2-bias-variance"], ["ML", "Theory"]],
      ["m2-explainability", "Model Explainability", "Intermediate", "High", 60, ["m2-random-forest"], ["ML", "XAI"]],
      ["m2-shap", "SHAP", "Intermediate", "High", 60, ["m2-explainability"], ["ML", "XAI"]],
      ["m2-lime", "LIME", "Intermediate", "Medium", 45, ["m2-explainability"], ["ML", "XAI"]],
      ["m2-imbalanced", "Imbalanced Dataset Handling", "Intermediate", "High", 60, ["m2-classification-metrics"], ["ML", "Data"]],
      ["m2-anomaly-detection", "Anomaly Detection", "Intermediate", "High", 75, ["m2-isolation-forest"], ["ML", "Anomaly"]],
      ["m2-classification-metrics", "Classification Metrics", "Beginner", "Critical", 60, ["m2-logistic-regression"], ["ML", "Metrics"]],
      ["m2-regression-metrics", "Regression Metrics", "Beginner", "High", 45, ["m2-linear-regression"], ["ML", "Metrics"]],
      ["m2-sklearn", "Scikit-learn", "Beginner", "Critical", 90, ["m2-pandas", "m2-numpy"], ["ML", "Library"]],
      ["m2-pandas", "Pandas", "Beginner", "Critical", 90, [], ["Data", "Python"]],
      ["m2-numpy", "NumPy", "Beginner", "Critical", 90, ["m1-matrices"], ["Math", "Python"]],
      ["m2-optuna", "Optuna", "Intermediate", "Medium", 60, ["m2-hpo"], ["ML", "Tuning"]],
      ["m2-matplotlib", "Matplotlib", "Beginner", "Medium", 45, ["m2-numpy"], ["Visualization"]],
      ["m2-seaborn", "Seaborn", "Beginner", "Medium", 45, ["m2-matplotlib", "m2-pandas"], ["Visualization"]],
    ],
    ["Machine Learning"]
  ),

  // MONTH 3: DEEP LEARNING (26)
  ...expand(
    "phase-3",
    "mod-m3-dl",
    [
      ["m3-ann", "Artificial Neural Networks", "Beginner", "Critical", 75, ["m1-backpropagation"], ["DL", "Foundations"]],
      ["m3-cnn", "Convolutional Neural Networks", "Intermediate", "High", 90, ["m3-ann"], ["DL", "Vision"]],
      ["m3-rnn", "Recurrent Neural Networks", "Intermediate", "Medium", 75, ["m3-ann"], ["DL", "Sequences"]],
      ["m3-lstm", "LSTM", "Intermediate", "Medium", 60, ["m3-rnn"], ["DL", "Sequences"]],
      ["m3-gru", "GRU", "Intermediate", "Medium", 45, ["m3-lstm"], ["DL", "Sequences"]],
      ["m3-autoencoders", "Autoencoders", "Intermediate", "Medium", 60, ["m3-ann"], ["DL", "Representation"]],
      ["m3-vae", "Variational Autoencoders", "Advanced", "Medium", 75, ["m3-autoencoders", "m1-kl-divergence"], ["DL", "Generative"]],
      ["m3-gan", "Generative Adversarial Networks", "Advanced", "Medium", 75, ["m3-cnn"], ["DL", "Generative"]],
      ["m3-diffusion", "Diffusion Models", "Advanced", "High", 90, ["m3-vae"], ["DL", "Generative"]],
      ["m3-activations", "Activation Functions", "Beginner", "High", 45, ["m3-ann"], ["DL", "Components"]],
      ["m3-loss-functions", "Loss Functions", "Beginner", "Critical", 60, ["m1-cross-entropy"], ["DL", "Training"]],
      ["m3-gd-variants", "Gradient Descent Variants", "Intermediate", "High", 60, ["m1-gradient-descent"], ["DL", "Optimization"]],
      ["m3-adam", "Adam Optimizer", "Intermediate", "Critical", 60, ["m3-gd-variants"], ["DL", "Optimization"]],
      ["m3-batch-norm", "Batch Normalization", "Intermediate", "High", 45, ["m3-ann"], ["DL", "Stability"]],
      ["m3-layer-norm", "Layer Normalization", "Intermediate", "Critical", 45, ["m3-batch-norm"], ["DL", "Transformers"]],
      ["m3-dropout", "Dropout", "Beginner", "High", 45, ["m2-overfitting", "m3-ann"], ["DL", "Regularization"]],
      ["m3-transfer-learning", "Transfer Learning", "Intermediate", "Critical", 75, ["m3-cnn", "m3-pytorch"], ["DL", "Practical"]],
      ["m3-gpu-computing", "GPU Computing", "Intermediate", "High", 60, ["m3-tensor-ops"], ["Hardware", "GPU"]],
      ["m3-cuda", "CUDA Fundamentals", "Advanced", "Medium", 75, ["m3-gpu-computing"], ["GPU", "CUDA"]],
      ["m3-tensor-ops", "Tensor Operations", "Beginner", "Critical", 60, ["m2-numpy"], ["PyTorch", "Tensors"]],
      ["m3-pytorch", "PyTorch", "Intermediate", "Critical", 120, ["m3-tensor-ops", "m1-backpropagation"], ["PyTorch", "Framework"]],
      ["m3-tensorflow", "TensorFlow", "Intermediate", "Medium", 75, ["m3-ann"], ["Framework"]],
      ["m3-keras", "Keras", "Beginner", "Medium", 60, ["m3-tensorflow"], ["Framework"]],
      ["m3-hf-fundamentals", "Hugging Face Fundamentals", "Intermediate", "Critical", 90, ["m3-pytorch", "m3-transfer-learning"], ["Hugging Face"]],
      ["m3-training-loops", "Custom Training Loops", "Intermediate", "Critical", 90, ["m3-pytorch", "m3-adam"], ["PyTorch", "Training"]],
      ["m3-checkpoints", "Model Checkpoints", "Intermediate", "High", 45, ["m3-training-loops"], ["PyTorch", "Ops"]],
    ],
    ["Deep Learning"]
  ),

  // MONTH 4: TRANSFORMERS AND LARGE LANGUAGE MODELS (40 + 4 exercises)
  ...expand(
    "phase-4",
    "mod-m4-llm",
    [
      ["m4-nlp", "Natural Language Processing", "Beginner", "High", 60, [], ["NLP", "Foundations"]],
      ["m4-tokenization", "Tokenization", "Beginner", "Critical", 60, ["m4-nlp"], ["LLM", "Tokens"]],
      ["m4-bpe", "Byte Pair Encoding", "Intermediate", "Critical", 75, ["m4-tokenization"], ["LLM", "Tokens"]],
      ["m4-word-embeddings", "Word Embeddings", "Beginner", "High", 60, ["m1-cosine-similarity", "m4-nlp"], ["Embeddings"]],
      ["m4-sentence-embeddings", "Sentence Embeddings", "Intermediate", "High", 60, ["m4-word-embeddings"], ["Embeddings", "RAG"]],
      ["m4-positional-encoding", "Positional Encoding", "Intermediate", "Critical", 60, ["m4-word-embeddings"], ["Transformers"]],
      ["m4-self-attention", "Self-Attention", "Intermediate", "Critical", 90, ["m4-qkv", "m1-softmax"], ["Transformers", "Attention"]],
      ["m4-scaled-dot-attention", "Scaled Dot-Product Attention", "Intermediate", "Critical", 75, ["m4-self-attention"], ["Transformers", "Math"]],
      ["m4-multi-head-attention", "Multi-Head Attention", "Intermediate", "Critical", 90, ["m4-scaled-dot-attention"], ["Transformers", "Attention"]],
      ["m4-qkv", "Query, Key and Value", "Intermediate", "Critical", 60, ["m1-matrix-multiplication"], ["Transformers"]],
      ["m4-ffn", "Feed Forward Networks", "Intermediate", "High", 60, ["m3-ann"], ["Transformers"]],
      ["m4-layer-norm", "Layer Normalization", "Intermediate", "High", 45, ["m3-layer-norm"], ["Transformers"]],
      ["m4-residuals", "Residual Connections", "Intermediate", "High", 45, ["m3-ann"], ["Transformers"]],
      ["m4-encoder", "Encoder Architecture", "Intermediate", "High", 60, ["m4-multi-head-attention"], ["Transformers"]],
      ["m4-decoder", "Decoder Architecture", "Intermediate", "Critical", 75, ["m4-multi-head-attention"], ["Transformers", "LLM"]],
      ["m4-transformer-arch", "Transformer Architecture", "Intermediate", "Critical", 90, ["m4-encoder", "m4-decoder", "m4-positional-encoding"], ["Transformers"]],
      ["m4-context-window", "Context Window", "Beginner", "High", 45, ["m4-transformer-arch"], ["LLM", "Inference"]],
      ["m4-kv-cache", "KV Cache", "Advanced", "Critical", 75, ["m4-decoder"], ["LLM", "Inference"]],
      ["m4-rope", "Rotary Positional Embeddings", "Advanced", "High", 75, ["m4-positional-encoding"], ["LLM", "Architecture"]],
      ["m4-gqa", "Grouped Query Attention", "Advanced", "High", 60, ["m4-mqa", "m4-kv-cache"], ["LLM", "Inference"]],
      ["m4-mqa", "Multi-Query Attention", "Advanced", "Medium", 60, ["m4-multi-head-attention"], ["LLM", "Inference"]],
      ["m4-moe", "Mixture of Experts", "Advanced", "High", 75, ["m4-ffn"], ["LLM", "Scaling"]],
      ["m4-temperature", "Temperature", "Beginner", "Critical", 45, ["m1-softmax"], ["Decoding"]],
      ["m4-top-k", "Top-K Sampling", "Beginner", "High", 45, ["m4-temperature"], ["Decoding"]],
      ["m4-top-p", "Top-P Sampling", "Beginner", "High", 45, ["m4-temperature"], ["Decoding"]],
      ["m4-greedy", "Greedy Decoding", "Beginner", "Medium", 30, ["m4-decoder"], ["Decoding"]],
      ["m4-beam-search", "Beam Search", "Intermediate", "Medium", 60, ["m4-greedy"], ["Decoding"]],
      ["m4-speculative-decoding", "Speculative Decoding", "Advanced", "Medium", 75, ["m4-kv-cache"], ["Inference"]],
      ["m4-structured-gen", "Structured Generation", "Intermediate", "High", 60, ["m4-decoder"], ["Decoding", "JSON"]],
      ["m4-gpt", "GPT Architecture", "Intermediate", "Critical", 75, ["m4-decoder"], ["LLM", "Families"]],
      ["m4-bert", "BERT", "Intermediate", "High", 60, ["m4-encoder"], ["LLM", "Families"]],
      ["m4-t5", "T5", "Intermediate", "Medium", 60, ["m4-transformer-arch"], ["LLM", "Families"]],
      ["m4-llama", "Llama", "Intermediate", "High", 60, ["m4-gpt", "m4-rope", "m4-gqa"], ["LLM", "Open Weights"]],
      ["m4-mistral", "Mistral", "Intermediate", "Medium", 45, ["m4-llama", "m4-moe"], ["LLM", "Open Weights"]],
      ["m4-qwen", "Qwen", "Intermediate", "Medium", 45, ["m4-llama"], ["LLM", "Open Weights"]],
      ["m4-deepseek", "DeepSeek", "Advanced", "High", 60, ["m4-moe"], ["LLM", "Open Weights"]],
      ["m4-gemma", "Gemma", "Intermediate", "Medium", 45, ["m4-gpt"], ["LLM", "Open Weights"]],
      ["m4-claude", "Claude", "Beginner", "High", 45, ["m4-gpt"], ["LLM", "Frontier"]],
      ["m4-gemini", "Gemini", "Beginner", "High", 45, ["m4-gpt"], ["LLM", "Frontier"]],
      ["m4-openai-models", "OpenAI Model Families", "Beginner", "High", 45, ["m4-gpt"], ["LLM", "Frontier"]],
    ],
    ["Transformers", "LLM"]
  ),

  // MONTH 4: PRACTICAL EXERCISES (4)
  ...expand(
    "phase-4",
    "mod-m4-prac",
    [
      ["m4-ex-tokenizer", "Build a Tokenizer from Scratch", "Intermediate", "Critical", 90, ["m4-bpe"], ["Practical", "PyTorch"]],
      ["m4-ex-self-attention", "Implement Self-Attention using PyTorch", "Intermediate", "Critical", 90, ["m4-self-attention", "m3-pytorch"], ["Practical", "PyTorch"]],
      ["m4-ex-small-transformer", "Build a Small Transformer", "Advanced", "Critical", 120, ["m4-ex-self-attention", "m4-multi-head-attention"], ["Practical", "PyTorch"]],
      ["m4-ex-train-slm", "Train a Small Language Model", "Advanced", "Critical", 150, ["m4-ex-small-transformer", "m4-ex-tokenizer"], ["Practical", "LLM"]],
    ],
    ["Practical Exercise"]
  ),

  // MONTH 5: GENERATIVE AI ENGINEERING (30)
  ...expand(
    "phase-5",
    "mod-m5-genai",
    [
      ["m5-prompt-eng", "Prompt Engineering", "Beginner", "Critical", 60, ["m4-gpt"], ["GenAI", "Prompting"]],
      ["m5-zero-shot", "Zero-Shot Prompting", "Beginner", "High", 30, ["m5-prompt-eng"], ["Prompting"]],
      ["m5-few-shot", "Few-Shot Prompting", "Beginner", "High", 45, ["m5-zero-shot"], ["Prompting"]],
      ["m5-system-instructions", "System Instructions", "Beginner", "Critical", 45, ["m5-prompt-eng"], ["Prompting"]],
      ["m5-context-eng", "Context Engineering", "Intermediate", "Critical", 75, ["m5-system-instructions", "m4-context-window"], ["GenAI", "Architecture"]],
      ["m5-prompt-chaining", "Prompt Chaining", "Intermediate", "High", 60, ["m5-prompt-eng"], ["GenAI", "Workflows"]],
      ["m5-function-calling", "Function Calling", "Intermediate", "Critical", 75, ["m5-json-schema"], ["GenAI", "Tools"]],
      ["m5-tool-calling", "Tool Calling", "Intermediate", "Critical", 75, ["m5-function-calling"], ["GenAI", "Tools"]],
      ["m5-structured-outputs", "Structured Outputs", "Intermediate", "Critical", 60, ["m1-pydantic", "m5-json-schema"], ["GenAI", "Reliability"]],
      ["m5-json-schema", "JSON Schema", "Beginner", "High", 45, [], ["Schemas", "API"]],
      ["m5-streaming", "Streaming Responses", "Intermediate", "High", 60, ["m1-fastapi"], ["UX", "SSE"]],
      ["m5-conv-memory", "Conversation Memory", "Intermediate", "High", 60, ["m5-context-eng"], ["Memory", "Chat"]],
      ["m5-model-routing", "Model Routing", "Intermediate", "High", 60, ["m5-litellm"], ["Architecture", "Cost"]],
      ["m5-semantic-caching", "Semantic Caching", "Intermediate", "High", 60, ["m1-cosine-similarity"], ["Performance", "Cost"]],
      ["m5-hallucination-reduction", "Hallucination Reduction", "Intermediate", "Critical", 75, ["m5-context-eng"], ["Reliability"]],
      ["m5-ai-guardrails", "AI Guardrails", "Intermediate", "Critical", 75, ["m5-structured-outputs"], ["Safety", "Production"]],
      ["m5-cost-optimization", "LLM API Cost Optimization", "Intermediate", "High", 60, ["m5-model-routing", "m5-semantic-caching"], ["FinOps"]],
      ["m5-llm-eval", "LLM Evaluation", "Intermediate", "Critical", 90, ["m5-hallucination-reduction"], ["Evaluation"]],
      ["m5-openai-api", "OpenAI API", "Beginner", "High", 60, ["m5-function-calling"], ["SDK"]],
      ["m5-gemini-api", "Gemini API", "Beginner", "High", 60, ["m5-function-calling"], ["SDK"]],
      ["m5-claude-api", "Claude API", "Beginner", "High", 60, ["m5-function-calling"], ["SDK"]],
      ["m5-huggingface", "Hugging Face", "Intermediate", "High", 60, ["m3-hf-fundamentals"], ["Open Source"]],
      ["m5-ollama", "Ollama", "Beginner", "High", 45, [], ["Local LLM"]],
      ["m5-lm-studio", "LM Studio", "Beginner", "Medium", 45, [], ["Local LLM"]],
      ["m5-litellm", "LiteLLM", "Intermediate", "High", 60, ["m5-openai-api", "m5-gemini-api"], ["Gateway"]],
      ["m5-fastapi-integration", "FastAPI Integration", "Intermediate", "Critical", 75, ["m1-fastapi", "m5-streaming"], ["Backend"]],
      ["m5-streamlit", "Streamlit", "Beginner", "Medium", 45, [], ["UI", "Prototype"]],
      ["m5-gradio", "Gradio", "Beginner", "Medium", 45, [], ["UI", "Prototype"]],
      ["m5-nl2sql", "Natural Language to SQL", "Intermediate", "High", 90, ["m1-sql", "m5-structured-outputs", "m5-ai-guardrails"], ["GenAI", "Data"]],
      ["m5-prompt-versioning", "Prompt Versioning", "Intermediate", "High", 45, ["m5-llm-eval"], ["Ops"]],
    ],
    ["Generative AI"]
  ),

  // MONTH 6: ADVANCED RAG ENGINEERING (42)
  ...expand(
    "phase-6",
    "mod-m6-rag",
    [
      ["m6-rag", "Retrieval Augmented Generation", "Intermediate", "Critical", 90, ["m4-sentence-embeddings", "m5-context-eng"], ["RAG", "Core"]],
      ["m6-doc-loading", "Document Loading", "Beginner", "High", 45, ["m6-rag"], ["RAG", "Ingestion"]],
      ["m6-pdf-extraction", "PDF Extraction", "Intermediate", "High", 60, ["m6-doc-loading"], ["RAG", "Parsing"]],
      ["m6-text-extraction", "Text Extraction", "Beginner", "High", 45, ["m6-doc-loading"], ["RAG", "Parsing"]],
      ["m6-chunking", "Chunking Strategies", "Intermediate", "Critical", 75, ["m6-text-extraction"], ["RAG", "Chunking"]],
      ["m6-embedding-models", "Embedding Models", "Intermediate", "Critical", 60, ["m4-sentence-embeddings"], ["RAG", "Embeddings"]],
      ["m6-vector-dbs", "Vector Databases", "Intermediate", "Critical", 75, ["m6-embedding-models"], ["RAG", "Storage"]],
      ["m6-semantic-search", "Semantic Search", "Intermediate", "Critical", 60, ["m1-cosine-similarity", "m6-vector-dbs"], ["RAG", "Retrieval"]],
      ["m6-similarity-search", "Similarity Search", "Beginner", "High", 45, ["m6-semantic-search"], ["RAG", "Retrieval"]],
      ["m6-retrieval", "Retrieval", "Intermediate", "Critical", 60, ["m6-semantic-search"], ["RAG"]],
      ["m6-answer-generation", "Answer Generation", "Intermediate", "High", 60, ["m6-retrieval", "m5-hallucination-reduction"], ["RAG"]],
      ["m6-hybrid-search", "Hybrid Search", "Intermediate", "Critical", 75, ["m6-bm25", "m6-semantic-search"], ["RAG", "Advanced"]],
      ["m6-bm25", "BM25", "Intermediate", "High", 60, ["m1-info-theory"], ["Search", "Sparse"]],
      ["m6-semantic-chunking", "Semantic Chunking", "Intermediate", "High", 60, ["m6-chunking"], ["RAG", "Chunking"]],
      ["m6-parent-child", "Parent-Child Retrieval", "Intermediate", "High", 60, ["m6-chunking"], ["RAG", "Retrieval"]],
      ["m6-query-rewriting", "Query Rewriting", "Intermediate", "High", 60, ["m6-retrieval"], ["RAG", "Query"]],
      ["m6-query-expansion", "Query Expansion", "Intermediate", "High", 60, ["m6-query-rewriting"], ["RAG", "Query"]],
      ["m6-multi-query", "Multi-Query Retrieval", "Intermediate", "High", 60, ["m6-query-expansion"], ["RAG", "Retrieval"]],
      ["m6-hyde", "HyDE", "Advanced", "Medium", 60, ["m6-query-expansion"], ["RAG", "Retrieval"]],
      ["m6-reranking", "Cross-Encoder Reranking", "Advanced", "Critical", 75, ["m6-hybrid-search"], ["RAG", "Reranking"]],
      ["m6-contextual-retrieval", "Contextual Retrieval", "Advanced", "High", 75, ["m6-chunking", "m6-hybrid-search"], ["RAG", "Advanced"]],
      ["m6-graphrag", "GraphRAG", "Advanced", "High", 90, ["m6-knowledge-graphs", "m6-rag"], ["RAG", "Graphs"]],
      ["m6-agentic-rag", "Agentic RAG", "Advanced", "Critical", 90, ["m6-query-rewriting"], ["RAG", "Agents"]],
      ["m6-corrective-rag", "Corrective RAG", "Advanced", "High", 75, ["m6-agentic-rag"], ["RAG", "Self-Correction"]],
      ["m6-self-rag", "Self-RAG", "Advanced", "High", 75, ["m6-corrective-rag"], ["RAG", "Reflection"]],
      ["m6-multimodal-rag", "Multimodal RAG", "Advanced", "High", 90, ["m6-pdf-extraction"], ["RAG", "Multimodal"]],
      ["m6-knowledge-graphs", "Knowledge Graphs", "Advanced", "High", 90, ["m6-rag"], ["Graphs", "Knowledge"]],
      ["m6-metadata-filtering", "Metadata Filtering", "Intermediate", "Critical", 60, ["m6-vector-dbs"], ["RAG", "Production"]],
      ["m6-acl-retrieval", "Access-Controlled Retrieval", "Intermediate", "Critical", 75, ["m6-metadata-filtering"], ["RAG", "Security"]],
      ["m6-rag-eval", "RAG Evaluation", "Intermediate", "Critical", 75, ["m6-ragas"], ["RAG", "Evaluation"]],
      ["m6-citation-verification", "Citation Verification", "Intermediate", "Critical", 60, ["m6-answer-generation"], ["RAG", "Trust"]],
      ["m6-faiss", "FAISS", "Intermediate", "High", 60, ["m6-vector-dbs"], ["Vector DB"]],
      ["m6-chromadb", "ChromaDB", "Beginner", "Medium", 45, ["m6-vector-dbs"], ["Vector DB"]],
      ["m6-qdrant", "Qdrant", "Intermediate", "High", 60, ["m6-vector-dbs", "m6-metadata-filtering"], ["Vector DB"]],
      ["m6-pinecone", "Pinecone", "Intermediate", "Medium", 45, ["m6-vector-dbs"], ["Vector DB"]],
      ["m6-weaviate", "Weaviate", "Intermediate", "Medium", 45, ["m6-vector-dbs"], ["Vector DB"]],
      ["m6-milvus", "Milvus", "Intermediate", "Medium", 45, ["m6-vector-dbs"], ["Vector DB"]],
      ["m6-pgvector", "PostgreSQL pgvector", "Intermediate", "Critical", 75, ["m1-postgresql", "m6-vector-dbs"], ["Vector DB", "Postgres"]],
      ["m6-langchain", "LangChain", "Intermediate", "High", 75, ["m6-rag"], ["Framework"]],
      ["m6-llamaindex", "LlamaIndex", "Intermediate", "High", 75, ["m6-rag"], ["Framework"]],
      ["m6-haystack", "Haystack", "Intermediate", "Medium", 60, ["m6-rag"], ["Framework"]],
      ["m6-ragas", "Ragas", "Intermediate", "High", 60, ["m5-llm-eval", "m6-answer-generation"], ["Evaluation"]],
    ],
    ["RAG"]
  ),
];
