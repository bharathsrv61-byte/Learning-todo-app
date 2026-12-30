import type { MathFormula } from "@/types";

export const FORMULAS_SEED: MathFormula[] = [
  {
    id: "math-dot-product",
    title: "Dot Product",
    category: "Linear Algebra",
    difficulty: "Beginner",
    latex: "$$\\mathbf{a} \\cdot \\mathbf{b} = \\sum_{i=1}^{n} a_i b_i = \\|\\mathbf{a}\\|\\|\\mathbf{b}\\|\\cos\\theta$$",
    derivation:
      "Derived from the law of cosines applied to the triangle formed by vectors a, b, and a - b: ||a - b||^2 = ||a||^2 + ||b||^2 - 2||a||||b||cos(θ), which simplifies algebraically to 2 Σ a_i b_i.",
    solvedExample:
      "For a = [2, 3, -1] and b = [4, -1, 5]: a · b = (2)(4) + (3)(-1) + (-1)(5) = 8 - 3 - 5 = 0 (vectors are orthogonal!).",
    practiceQuestion: "Compute the dot product of u = [1, -2, 4] and v = [3, 5, 2].",
    practiceAnswer: "1*3 + (-2)*5 + 4*2 = 3 - 10 + 8 = 1",
    bookmarked: true,
    personalNote: "",
    calculatorId: "dot-product",
  },
  {
    id: "math-cosine-sim",
    title: "Cosine Similarity",
    category: "Vector Spaces & Retrieval",
    difficulty: "Beginner",
    latex: "$$\\cos(\\theta) = \\frac{\\mathbf{A} \\cdot \\mathbf{B}}{\\|\\mathbf{A}\\|_2 \\|\\mathbf{B}\\|_2}$$",
    derivation:
      "Dividing the dot product ||A||||B||cos(θ) by the product of vector norms isolates cos(θ) ∈ [-1, 1], removing sensitivity to vector magnitude.",
    solvedExample:
      "A = [3, 4] (||A|| = 5), B = [6, 8] (||B|| = 10): A·B = 18 + 32 = 50 -> 50 / (5 * 10) = 1.0.",
    practiceQuestion: "What is the cosine similarity between A = [1, 0] and B = [1, 1]?",
    practiceAnswer: "(1*1 + 0*1) / (1 * sqrt(2)) = 1 / sqrt(2) ≈ 0.7071",
    bookmarked: true,
    personalNote: "",
    calculatorId: "cosine-similarity",
  },
  {
    id: "math-euclidean",
    title: "Euclidean Distance",
    category: "Vector Spaces & Retrieval",
    difficulty: "Beginner",
    latex: "$$d(\\mathbf{p}, \\mathbf{q}) = \\sqrt{\\sum_{i=1}^{n} (p_i - q_i)^2} = \\|\\mathbf{p} - \\mathbf{q}\\|_2$$",
    derivation:
      "Direct generalization of the Pythagorean theorem to n-dimensional Euclidean space R^n.",
    solvedExample:
      "p = [1, 2], q = [4, 6]: sqrt((1-4)^2 + (2-6)^2) = sqrt(9 + 16) = 5.",
    practiceQuestion: "Find the Euclidean distance between [2, -1, 3] and [5, 3, 3].",
    practiceAnswer: "sqrt((5-2)^2 + (3 - (-1))^2 + (3-3)^2) = sqrt(9 + 16 + 0) = 5",
    bookmarked: false,
    personalNote: "",
    calculatorId: "euclidean-distance",
  },
  {
    id: "math-matmul",
    title: "Matrix Multiplication",
    category: "Linear Algebra",
    difficulty: "Beginner",
    latex: "$$(AB)_{ij} = \\sum_{k=1}^{m} A_{ik} B_{kj}, \\quad A \\in \\mathbb{R}^{n \\times m}, B \\in \\mathbb{R}^{m \\times p}$$",
    derivation:
      "Represents composition of two linear transformations: applying transformation B followed by transformation A.",
    solvedExample:
      "[[1, 2], [3, 4]] × [[5, 6], [7, 8]] = [[1*5+2*7, 1*6+2*8], [3*5+4*7, 3*6+4*8]] = [[19, 22], [43, 50]].",
    practiceQuestion: "If A is 4×3 and B is 3×5, what is the shape of AB?",
    practiceAnswer: "4 × 5",
    bookmarked: false,
    personalNote: "",
    calculatorId: "matrix-multiplication",
  },
  {
    id: "math-softmax",
    title: "Softmax Function (Numerically Stable)",
    category: "Probability & Deep Learning",
    difficulty: "Intermediate",
    latex: "$$\\text{softmax}(z_i) = \\frac{e^{z_i - \\max(z)}}{\\sum_{j=1}^{K} e^{z_j - \\max(z)}}$$",
    derivation:
      "Converts arbitrary real logits into a valid probability distribution summing to 1. Subtracting max(z) cancels out in numerator/denominator while preventing floating-point overflow.",
    solvedExample:
      "For z = [2.0, 1.0, 0.1]: shifted = [0, -1.0, -1.9], exp = [1, 0.3679, 0.1496], sum = 1.5175 -> [0.659, 0.242, 0.099].",
    practiceQuestion: "What happens to softmax outputs as temperature T -> 0+?",
    practiceAnswer: "Dividing logits by tiny T sharpens the distribution toward a one-hot argmax (greedy decoding).",
    bookmarked: true,
    personalNote: "",
    calculatorId: "softmax",
  },
  {
    id: "math-cross-entropy",
    title: "Cross-Entropy Loss",
    category: "Information Theory",
    difficulty: "Intermediate",
    latex: "$$H(p, q) = -\\sum_{i=1}^{C} p_i \\log(q_i) = H(p) + D_{\\text{KL}}(p \\parallel q)$$",
    derivation:
      "Measures average bits/nats needed to encode events from true distribution p using predicted distribution q. Minimizing cross-entropy is identical to minimizing KL divergence from q to p.",
    solvedExample:
      "True one-hot p = [1, 0, 0], predicted q = [0.7, 0.2, 0.1]: H = -1 * ln(0.7) ≈ 0.3567 nats.",
    practiceQuestion: "If true class probability predicted by a language model is q = 0.25, what is the NLL loss (natural log) and perplexity?",
    practiceAnswer: "Loss = -ln(0.25) = ln(4) ≈ 1.3863; Perplexity = exp(Loss) = 4.",
    bookmarked: true,
    personalNote: "",
    calculatorId: "cross-entropy",
  },
  {
    id: "math-gradient-descent",
    title: "Gradient Descent Update Rule",
    category: "Optimization & Calculus",
    difficulty: "Beginner",
    latex: "$$\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)$$",
    derivation:
      "From first-order Taylor expansion L(θ + Δθ) ≈ L(θ) + ∇L(θ)^T Δθ: choosing Δθ = -η∇L(θ) guarantees L decreases most steeply for sufficiently small step η > 0.",
    solvedExample:
      "For f(x) = x^2 at x_0 = 4, η = 0.25: grad = 2(4) = 8 -> x_1 = 4 - 0.25(8) = 2.",
    practiceQuestion: "If f(w) = (w - 3)^2, w_0 = 7, and η = 0.1, compute w_1.",
    practiceAnswer: "grad = 2(7 - 3) = 8 -> w_1 = 7 - 0.1(8) = 6.2",
    bookmarked: true,
    personalNote: "",
    calculatorId: "gradient-descent",
  },
  {
    id: "math-attention-score",
    title: "Attention Score & Scaled Dot-Product Attention",
    category: "Transformers",
    difficulty: "Advanced",
    latex: "$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$",
    derivation:
      "Dot products of d_k-dimensional unit-variance vectors have variance d_k. Scaling by 1/sqrt(d_k) normalizes variance back to 1, preserving healthy softmax gradients.",
    solvedExample:
      "For q = [1, 0], k_1 = [1, 0], k_2 = [0, 1], d_k = 2: scores = [1/√2, 0] ≈ [0.707, 0] -> softmax ≈ [0.67, 0.33].",
    practiceQuestion: "If d_k = 64, what is the scaling factor applied to QK^T?",
    practiceAnswer: "1 / sqrt(64) = 1/8 = 0.125",
    bookmarked: true,
    personalNote: "",
    calculatorId: "scaled-attention",
  },
];
