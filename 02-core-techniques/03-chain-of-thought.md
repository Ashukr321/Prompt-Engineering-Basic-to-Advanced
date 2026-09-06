# Chain-of-Thought (CoT) Prompting

> "Think step by step" — three words that measurably improve accuracy on anything requiring multi-step reasoning.

---

## What it is

Instruct the model to reason through a problem step-by-step before giving a final answer, instead of jumping straight to a conclusion.

## Why it works

Models generate tokens sequentially. Forcing intermediate reasoning to be written out means each step becomes context for the next — compounding accuracy instead of gambling on one leap.

```
❌ Without CoT:
Q: "A shirt costs $15 with 20% off. Final price?"
A: "$11"  ✗ (wrong — jumped straight to an answer)

✅ With CoT ("...think step by step"):
A: "20% of $15 = $3.00
    $15 - $3.00 = $12.00
    Final price: $12.00"  ✓
```

## Three ways to trigger it

**1. The magic phrase**
```javascript
const prompt = `${question}\n\nThink step by step.`;
// or: "Let's reason through this carefully."
```

**2. Explicit steps**
```javascript
const prompt = `
${question}

Follow these steps:
1. Identify the key information given
2. Determine the approach/formula
3. Work through the calculation
4. State the final answer clearly
`;
```

**3. Few-shot CoT** — show a worked example
```javascript
const prompt = `
Solve step by step.

Example:
Problem: A store has 24 apples, sells 1/3 of them. How many remain?
Step 1: Sold = 24 × (1/3) = 8
Step 2: Remaining = 24 - 8 = 16
Answer: 16

Now solve:
Problem: ${newProblem}
`;
```

## Real developer use cases

**Debugging**
```javascript
const prompt = `
I have a bug. Think through this step by step.

Error: ${errorMessage}
Code:
\`\`\`${language}
${code}
\`\`\`

1. What is the error telling us?
2. Which line causes it?
3. Why does that line fail?
4. What is the correct fix?
5. Any related issues to flag?
`;
```

**Architecture decisions**
```javascript
const prompt = `
Choose a database for this project. Reason through the tradeoffs.

Requirements: ${requirements}
Options: PostgreSQL, MongoDB, Redis, DynamoDB

1. Data structure requirements
2. Query patterns needed
3. Scalability requirements
4. Team expertise / operational complexity
5. Recommendation with reasoning
`;
```

## Zero-shot CoT vs few-shot CoT vs auto-CoT

| Type | Use when | Trigger |
|---|---|---|
| Zero-shot CoT | Simple reasoning | "Think step by step" |
| Few-shot CoT | Complex or domain-specific | 1–3 solved examples |
| Auto-CoT | Varied problem shapes | Model generates its own reasoning examples first |

## When CoT helps — and when it doesn't

**✅ Helps:** math/calculation, multi-step logic, code debugging, conditional business rules, planning/sequencing.

**❌ Hurts or wastes tokens:** simple factual lookups ("capital of France"), creative writing (reasoning kills spontaneity), classification (extra tokens, no accuracy gain), latency/cost-sensitive paths.

## Advanced: self-consistency

Generate multiple independent reasoning paths at higher temperature and take the majority answer — trades cost for accuracy on hard problems.

```javascript
async function coTWithConsistency(question, numSamples = 5) {
  const responses = await Promise.all(
    Array(numSamples).fill(null).map(() =>
      llm.chat({
        temperature: 0.7,
        messages: [{
          role: 'user',
          content: `${question}\n\nThink step by step. Give the final answer on the last line as "Answer: [answer]"`,
        }],
      })
    )
  );

  const answers = responses
    .map(r => r.content.match(/Answer: (.+)$/m)?.[1]?.trim())
    .filter(Boolean);

  const counts = answers.reduce((acc, a) => ((acc[a] = (acc[a] || 0) + 1), acc), {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}
```

Full writeup: [03-advanced-techniques/02-self-consistency.md](../03-advanced-techniques/02-self-consistency.md)

## 🔗 Related
- [02-few-shot-prompting.md](./02-few-shot-prompting.md)
- [../03-advanced-techniques/03-tree-of-thoughts.md](../03-advanced-techniques/03-tree-of-thoughts.md) — branching reasoning instead of a single chain
