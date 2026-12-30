"use client";

import React, { useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Bookmark, Calculator, Eye, EyeOff, Sigma } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "@/components/ui/primitives";
import { MarkdownRenderer } from "@/components/common/MarkdownRenderer";

type CalcId =
  | "matrix-multiplication"
  | "dot-product"
  | "cosine-similarity"
  | "softmax"
  | "gradient-descent"
  | "cross-entropy"
  | "attention-score"
  | "scaled-attention"
  | "euclidean-distance";

function parseVec(raw: string): number[] | null {
  const parts = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
  if (parts.length === 0 || parts.some((n) => Number.isNaN(n))) return null;
  return parts;
}

function parseMatrix(raw: string): number[][] | null {
  const rows = raw
    .split(";")
    .map((r) => parseVec(r))
    .filter((r) => r !== null) as number[][];
  if (rows.length === 0) return null;
  const cols = rows[0].length;
  if (cols === 0 || rows.some((r) => r.length !== cols)) return null;
  return rows;
}

function softmaxVec(v: number[]): number[] {
  const max = Math.max(...v);
  const exps = v.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export default function MathCenterPage() {
  const { data, updateFormula } = useAppStore();
  const [activeCalc, setActiveCalc] = useState<CalcId>("cosine-similarity");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [filterBookmarked, setFilterBookmarked] = useState(false);

  // Calculator inputs
  const [vecA, setVecA] = useState("3, 4, 0");
  const [vecB, setVecB] = useState("6, 8, 0");
  const [matA, setMatA] = useState("1, 2; 3, 4");
  const [matB, setMatB] = useState("5, 6; 7, 8");
  const [gdX0, setGdX0] = useState("8");
  const [gdLr, setGdLr] = useState("0.15");
  const [gdSteps, setGdSteps] = useState("5");
  const [ceTrue, setCeTrue] = useState("1, 0, 0");
  const [cePred, setCePred] = useState("0.7, 0.2, 0.1");
  const [dkVal, setDkVal] = useState("4");

  const calcResult = useMemo(() => {
    if (activeCalc === "dot-product" || activeCalc === "cosine-similarity" || activeCalc === "euclidean-distance") {
      const a = parseVec(vecA);
      const b = parseVec(vecB);
      if (!a || !b) return { error: "Enter valid comma-separated numbers for both vectors." };
      if (a.length !== b.length)
        return { error: `Dimension mismatch: A has ${a.length} dims, B has ${b.length} dims.` };

      const dot = a.reduce((s, val, i) => s + val * b[i], 0);
      const normA = Math.sqrt(a.reduce((s, val) => s + val * val, 0));
      const normB = Math.sqrt(b.reduce((s, val) => s + val * val, 0));
      const euclid = Math.sqrt(a.reduce((s, val, i) => s + (val - b[i]) ** 2, 0));

      if (activeCalc === "dot-product") {
        return {
          answer: `a · b = ${dot.toFixed(4)}`,
          steps: a.map((v, i) => `Term ${i + 1}: ${v} × ${b[i]} = ${(v * b[i]).toFixed(4)}`),
        };
      }
      if (activeCalc === "euclidean-distance") {
        return {
          answer: `d(a, b) = ${euclid.toFixed(4)}`,
          steps: [
            ...a.map((v, i) => `(${v} - ${b[i]})² = ${((v - b[i]) ** 2).toFixed(4)}`),
            `√(sum) = ${euclid.toFixed(4)}`,
          ],
        };
      }
      if (normA === 0 || normB === 0) {
        return { error: "Zero-norm vector detected. Cosine similarity is undefined for zero vectors." };
      }
      const cos = dot / (normA * normB);
      return {
        answer: `cos(θ) = ${cos.toFixed(6)}`,
        steps: [
          `Dot Product (A · B) = ${dot.toFixed(4)}`,
          `||A||₂ = ${normA.toFixed(4)}, ||B||₂ = ${normB.toFixed(4)}`,
          `cos(θ) = ${dot.toFixed(4)} / (${normA.toFixed(4)} × ${normB.toFixed(4)}) = ${cos.toFixed(6)}`,
        ],
      };
    }

    if (activeCalc === "matrix-multiplication") {
      const A = parseMatrix(matA);
      const B = parseMatrix(matB);
      if (!A || !B) return { error: "Use ';' between rows and ',' between numbers (e.g. 1, 2; 3, 4)." };
      if (A[0].length !== B.length)
        return {
          error: `Shape mismatch: A is ${A.length}×${A[0].length}, B is ${B.length}×${B[0].length}. Inner dims must match.`,
        };
      const out: number[][] = Array.from({ length: A.length }, () =>
        Array(B[0].length).fill(0)
      );
      const steps: string[] = [];
      for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < B[0].length; j++) {
          let sum = 0;
          const terms: string[] = [];
          for (let k = 0; k < A[0].length; k++) {
            sum += A[i][k] * B[k][j];
            terms.push(`${A[i][k]}×${B[k][j]}`);
          }
          out[i][j] = sum;
          steps.push(`C[${i},${j}] = ${terms.join(" + ")} = ${sum}`);
        }
      }
      return {
        answer: `Result (${A.length}×${B[0].length}): ${JSON.stringify(out)}`,
        steps,
      };
    }

    if (activeCalc === "softmax") {
      const z = parseVec(vecA);
      if (!z) return { error: "Enter valid logits separated by commas." };
      const probs = softmaxVec(z);
      const max = Math.max(...z);
      return {
        answer: `[${probs.map((p) => p.toFixed(4)).join(", ")}] (Sum = ${probs
          .reduce((a, b) => a + b, 0)
          .toFixed(4)})`,
        steps: [
          `Max logit (stability shift): ${max}`,
          ...z.map((val, i) => `z[${i}]=${val} → exp(${(val - max).toFixed(2)}) → p=${probs[i].toFixed(4)}`),
        ],
      };
    }

    if (activeCalc === "gradient-descent") {
      let x = Number(gdX0);
      const lr = Number(gdLr);
      const stepsCount = Math.min(20, Math.max(1, Math.round(Number(gdSteps))));
      if (Number.isNaN(x) || Number.isNaN(lr) || lr <= 0)
        return { error: "Provide valid starting x and positive learning rate η." };
      const steps: string[] = [];
      for (let t = 0; t < stepsCount; t++) {
        const loss = (x - 2) ** 2;
        const grad = 2 * (x - 2);
        const nextX = x - lr * grad;
        steps.push(`Step ${t}: x=${x.toFixed(4)}, f(x)=(x-2)²=${loss.toFixed(4)}, grad=${grad.toFixed(4)} → x_next=${nextX.toFixed(4)}`);
        x = nextX;
      }
      return { answer: `Minimizing f(x) = (x - 2)² → Final x = ${x.toFixed(5)}`, steps };
    }

    if (activeCalc === "cross-entropy") {
      const p = parseVec(ceTrue);
      const q = parseVec(cePred);
      if (!p || !q || p.length !== q.length)
        return { error: "Provide matching-length probability vectors p and q." };
      if (q.some((v) => v <= 0 || v > 1))
        return { error: "Predicted probabilities q must be in (0, 1]." };
      const loss = -p.reduce((s, pi, i) => s + (pi > 0 ? pi * Math.log(q[i]) : 0), 0);
      return {
        answer: `Cross-Entropy H(p, q) = ${loss.toFixed(5)} nats`,
        steps: p.map((pi, i) => `- (${pi}) × ln(${q[i]}) = ${(-pi * Math.log(q[i])).toFixed(5)}`),
      };
    }

    // Attention Score & Scaled Dot-Product Attention
    const Q = parseMatrix(matA);
    const K = parseMatrix(matB);
    const dk = Number(dkVal);
    if (!Q || !K || Q[0].length !== K[0].length || Number.isNaN(dk) || dk <= 0) {
      return {
        error: "Enter Q and K matrices with identical column count (d_k) and positive d_k.",
      };
    }
    const rawScores = Q.map((qRow) =>
      K.map((kRow) => qRow.reduce((s, v, idx) => s + v * kRow[idx], 0))
    );
    if (activeCalc === "attention-score") {
      return {
        answer: `Raw QKᵀ = ${JSON.stringify(rawScores.map((r) => r.map((v) => Number(v.toFixed(3)))))}`,
        steps: rawScores.map((row, i) => `Query ${i} scores: [${row.join(", ")}]`),
      };
    }
    const scale = Math.sqrt(dk);
    const scaled = rawScores.map((r) => r.map((v) => v / scale));
    const weights = scaled.map((r) => softmaxVec(r));
    return {
      answer: `Attention Weights = ${JSON.stringify(
        weights.map((r) => r.map((v) => Number(v.toFixed(4))))
      )}`,
      steps: [
        `Scaling factor: 1 / √${dk} = ${(1 / scale).toFixed(4)}`,
        ...scaled.map((r, i) => `Row ${i} scaled: [${r.map((x) => x.toFixed(3)).join(", ")}] → softmax: [${weights[i].map((w) => w.toFixed(4)).join(", ")}]`),
      ],
    };
  }, [activeCalc, vecA, vecB, matA, matB, gdX0, gdLr, gdSteps, ceTrue, cePred, dkVal]);

  if (!data) return null;

  const dayIndex =
    Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000) % Math.max(1, data.formulas.length);
  const dailyTopic = data.formulas[dayIndex];

  const formulas = filterBookmarked
    ? data.formulas.filter((f) => f.bookmarked)
    : data.formulas;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">AI Mathematics Learning Center</h1>
          <p className="text-xs text-muted">
            KaTeX derivations, solved examples, interactive calculators, and daily math drills
          </p>
        </div>
        <Button
          size="sm"
          variant={filterBookmarked ? "primary" : "outline"}
          onClick={() => setFilterBookmarked((b) => !b)}
        >
          <Bookmark className="h-3.5 w-3.5" />
          {filterBookmarked ? "Showing Bookmarked" : "Filter Bookmarks"}
        </Button>
      </div>

      {/* Daily Math Topic */}
      {dailyTopic && (
        <Card className="border-[#8B5CF6]/30 bg-[#8B5CF6]/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A78BFA]">
              <Sigma className="h-4 w-4" /> Daily AI Math Focus: {dailyTopic.title}
            </span>
            <Badge variant="purple">{dailyTopic.category}</Badge>
          </div>
          <MarkdownRenderer content={dailyTopic.latex} />
          <p className="text-xs text-muted">{dailyTopic.practiceQuestion}</p>
        </Card>
      )}

      {/* Interactive Calculators (All 9) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#06B6D4]" />
            Interactive AI Math Calculators (9 Built-In Tools)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["cosine-similarity", "Cosine Similarity"],
                ["dot-product", "Dot Product"],
                ["euclidean-distance", "Euclidean Distance"],
                ["matrix-multiplication", "Matrix Multiplication"],
                ["softmax", "Softmax"],
                ["gradient-descent", "Gradient Descent"],
                ["cross-entropy", "Cross Entropy"],
                ["attention-score", "Attention Score"],
                ["scaled-attention", "Scaled Dot-Product Attention"],
              ] as const
            ).map(([id, label]) => (
              <Button
                key={id}
                size="sm"
                variant={activeCalc === id ? "primary" : "outline"}
                onClick={() => setActiveCalc(id)}
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Dynamic Inputs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(activeCalc === "cosine-similarity" ||
              activeCalc === "dot-product" ||
              activeCalc === "euclidean-distance") && (
              <>
                <div>
                  <label className="text-xs text-muted">Vector A (comma-separated)</label>
                  <Input value={vecA} onChange={(e) => setVecA(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-muted">Vector B (comma-separated)</label>
                  <Input value={vecB} onChange={(e) => setVecB(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
              </>
            )}

            {activeCalc === "softmax" && (
              <div className="sm:col-span-2">
                <label className="text-xs text-muted">Logits Vector z</label>
                <Input value={vecA} onChange={(e) => setVecA(e.target.value)} className="mt-1 font-mono text-xs" />
              </div>
            )}

            {(activeCalc === "matrix-multiplication" ||
              activeCalc === "attention-score" ||
              activeCalc === "scaled-attention") && (
              <>
                <div>
                  <label className="text-xs text-muted">
                    {activeCalc === "matrix-multiplication" ? "Matrix A (rows by ';')" : "Query Matrix Q (rows by ';')"}
                  </label>
                  <Input value={matA} onChange={(e) => setMatA(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-muted">
                    {activeCalc === "matrix-multiplication" ? "Matrix B (rows by ';')" : "Key Matrix K (rows by ';')"}
                  </label>
                  <Input value={matB} onChange={(e) => setMatB(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                {activeCalc === "scaled-attention" && (
                  <div>
                    <label className="text-xs text-muted">d_k dimension</label>
                    <Input
                      type="number"
                      min={1}
                      value={dkVal}
                      onChange={(e) => setDkVal(e.target.value)}
                      className="mt-1 font-mono text-xs"
                    />
                  </div>
                )}
              </>
            )}

            {activeCalc === "gradient-descent" && (
              <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-muted">Initial x₀</label>
                  <Input value={gdX0} onChange={(e) => setGdX0(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-muted">Learning rate η</label>
                  <Input value={gdLr} onChange={(e) => setGdLr(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-muted">Iterations</label>
                  <Input value={gdSteps} onChange={(e) => setGdSteps(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
              </div>
            )}

            {activeCalc === "cross-entropy" && (
              <>
                <div>
                  <label className="text-xs text-muted">True distribution p</label>
                  <Input value={ceTrue} onChange={(e) => setCeTrue(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-muted">Predicted distribution q</label>
                  <Input value={cePred} onChange={(e) => setCePred(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
              </>
            )}
          </div>

          {/* Calculation Output */}
          <div className="rounded-xl border border-border bg-background/60 p-4 space-y-2">
            {"error" in calcResult ? (
              <div className="text-xs font-medium text-danger">{calcResult.error}</div>
            ) : (
              <>
                <div className="font-mono text-sm font-semibold text-[#22C55E]">
                  {calcResult.answer}
                </div>
                <div className="space-y-1 text-xs text-muted font-mono">
                  {calcResult.steps.map((s, idx) => (
                    <div key={idx}>• {s}</div>
                  ))}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Formula Library */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {formulas.map((f) => {
          const revealed = Boolean(revealedIds[f.id]);
          return (
            <Card key={f.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{f.title}</h3>
                    <Badge variant="muted">{f.difficulty}</Badge>
                  </div>
                  <div className="text-[11px] text-[#06B6D4]">{f.category}</div>
                </div>
                <button
                  type="button"
                  onClick={() => updateFormula(f.id, { bookmarked: !f.bookmarked })}
                  aria-label={`Bookmark ${f.title}`}
                  className={f.bookmarked ? "text-[#F59E0B]" : "text-muted hover:text-foreground"}
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                <MarkdownRenderer content={f.latex} />
              </div>

              <div className="text-xs space-y-1.5">
                <div>
                  <strong className="text-muted">Derivation:</strong> {f.derivation}
                </div>
                <div>
                  <strong className="text-muted">Solved Example:</strong> {f.solvedExample}
                </div>
              </div>

              <div className="rounded-lg border border-border/70 bg-card-elevated/40 p-3 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">Practice: {f.practiceQuestion}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setRevealedIds((prev) => ({ ...prev, [f.id]: !prev[f.id] }))
                    }
                  >
                    {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {revealed ? "Hide" : "Reveal"}
                  </Button>
                </div>
                {revealed && (
                  <div className="font-mono text-[#22C55E] border-t border-border pt-2">
                    {f.practiceAnswer}
                  </div>
                )}
              </div>

              <Textarea
                value={f.personalNote}
                onChange={(e) => updateFormula(f.id, { personalNote: e.target.value })}
                placeholder="Personal formula notes or intuition..."
                className="min-h-[60px] text-xs"
              />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
