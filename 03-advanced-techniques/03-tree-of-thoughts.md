# Tree-of-Thoughts (ToT)

> Instead of one linear chain of reasoning, explore several candidate next-steps at each point, evaluate them, and prune the weak branches — like a search tree instead of a single path.

---

## CoT vs ToT

```
Chain-of-Thought:           Tree-of-Thoughts:
  step 1                      step 1
    ↓                        /   |   \
  step 2                  1a    1b    1c   ← generate 3 candidates
    ↓                     ↓eval  ↓eval ↓eval
  step 3                  keep best 1-2, expand further
    ↓                     ...
  answer                  answer (from best surviving branch)
```

ToT is CoT + branching + evaluation + backtracking. It costs more (multiple generations per step) but recovers from a single bad reasoning step instead of committing to it.

## Prompted version (no external search library needed)

You don't need a special framework — you can approximate ToT with plain prompting by asking the model to generate options, then critique them, then pick:

```javascript
async function treeOfThoughts(problem) {
  // Step 1: generate candidate approaches
  const candidates = await llm.chat({
    messages: [{
      role: 'user',
      content: `${problem}\n\nPropose 3 distinct approaches to solve this. Label them A, B, C. Don't solve yet — just outline each approach in 2-3 sentences.`,
    }],
  });

  // Step 2: evaluate each candidate
  const evaluation = await llm.chat({
    messages: [{
      role: 'user',
      content: `Given these approaches:\n${candidates}\n\nEvaluate each for correctness and feasibility. Pick the strongest one and explain why in 1 sentence.`,
    }],
  });

  // Step 3: execute the winning approach
  const solution = await llm.chat({
    messages: [{
      role: 'user',
      content: `${problem}\n\nSolve using this approach:\n${evaluation}\n\nShow full step-by-step work.`,
    }],
  });

  return solution;
}
```

## When ToT earns its cost

✅ Problems with multiple valid strategies where picking the wrong one early is expensive to recover from: architecture decisions, algorithm design, multi-constraint planning, puzzle-like problems (e.g., game of 24, scheduling).

❌ Not worth it for: single-path problems (a lookup, a straightforward calculation), anything latency-sensitive — ToT is 3-5x+ the token cost of a single CoT call.

## 🔗 Related
- [02-self-consistency.md](./02-self-consistency.md) — branches after the fact (vote) vs. ToT branching during reasoning
- [../02-core-techniques/03-chain-of-thought.md](../02-core-techniques/03-chain-of-thought.md) — the single-chain baseline
