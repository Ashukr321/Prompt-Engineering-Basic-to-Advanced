# Self-Consistency

> Ask the same question multiple times with some randomness, then take the majority answer. Trades tokens/cost for accuracy on problems where one reasoning path can go wrong.

---

## The idea

Chain-of-thought gives you *one* reasoning path. Self-consistency samples *several* independent paths (via temperature > 0) and picks the most common final answer — the intuition being that wrong reasoning tends to diverge, while correct reasoning tends to converge on the same answer even via different routes.

```
Q: "A train travels 60mph for 2.5 hours, then 40mph for 1.5 hours. Total distance?"

Path 1: 60×2.5=150, 40×1.5=60, total=210        → 210
Path 2: (60×2.5)+(40×1.5) = 150+60 = 210        → 210
Path 3: mis-added 150+40=190                     → 190 (outlier)

Majority: 210 ✓
```

## Implementation

```javascript
async function selfConsistentAnswer(question, numSamples = 5) {
  const responses = await Promise.all(
    Array(numSamples).fill(null).map(() =>
      llm.chat({
        temperature: 0.7,
        messages: [{
          role: 'user',
          content: `${question}\n\nThink step by step. End with "Answer: [value]" on its own line.`,
        }],
      })
    )
  );

  const answers = responses
    .map(r => r.content.match(/Answer:\s*(.+)$/m)?.[1]?.trim())
    .filter(Boolean);

  const counts = answers.reduce((acc, a) => ((acc[a] = (acc[a] || 0) + 1), acc), {});
  const [best, votes] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  return { answer: best, confidence: votes / answers.length };
}
```

The `confidence` field (votes / total) is the practical payoff — low agreement is a signal to escalate to a human or a stronger model, not just a curiosity.

## When it's worth the cost

✅ **Worth it:** high-stakes math/logic, one-shot decisions with no way to verify after the fact, low-volume but high-value calls.

❌ **Not worth it:** high-volume/low-latency paths (5x the cost and latency), tasks with no single "correct" answer (creative writing, opinion), classification (better solved with [few-shot examples](../02-core-techniques/02-few-shot-prompting.md) than voting).

## 🔗 Related
- [../02-core-techniques/03-chain-of-thought.md](../02-core-techniques/03-chain-of-thought.md) — the single-path version this extends
- [03-tree-of-thoughts.md](./03-tree-of-thoughts.md) — explores multiple paths *during* reasoning instead of after
