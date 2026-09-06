# Few-Shot Prompting — Teaching AI with Examples

> Provide 2–5 input → output examples and the model learns the pattern — no training or fine-tuning required.

---

## Zero-shot vs one-shot vs few-shot

```
Zero-Shot (0 examples): relies purely on pretrained knowledge
"Classify: 'Great product!' → ?"

One-Shot (1 example): disambiguates format/boundary
"'Great product!' → positive
 Classify: 'Broke after one week'"

Few-Shot (2–5 examples): best accuracy + consistency
"'Great product!' → positive
 'Broke after one week' → negative
 'It's decent, nothing special' → neutral
 Classify: 'Fast delivery but packaging was damaged'"
```

## Why it works

Examples teach the model four things a description alone can't:
1. **Exact output format** — structure, not just content
2. **Your decision boundary** — what counts as "neutral" in *your* context
3. **Edge-case handling** — how to treat ambiguous inputs
4. **Domain vocabulary** — product- or industry-specific meaning

## Reusable template

```javascript
function buildFewShotPrompt(examples, newInput, task) {
  const examplesText = examples
    .map(ex => `Input: ${ex.input}\nOutput: ${ex.output}`)
    .join('\n\n');

  return `${task}

Examples:
${examplesText}

Now apply the same pattern:
Input: ${newInput}
Output:`;
}

buildFewShotPrompt(
  [
    { input: "I love this product!", output: "positive" },
    { input: "Complete waste of money", output: "negative" },
    { input: "Works as described, nothing exceptional", output: "neutral" },
  ],
  "Shipping took forever but the item is exactly what I needed",
  "Classify the sentiment of customer reviews."
);
```

## Real examples

**Entity extraction**
```
Extract name, company, and role from business introductions.

"Hi, I'm Sarah Chen from Stripe, working as a Backend Engineer."
→ {"name": "Sarah Chen", "company": "Stripe", "role": "Backend Engineer"}

"My name is Marcus Johnson. I'm the CTO at DataFlow Inc."
→ {"name": "Marcus Johnson", "company": "DataFlow Inc.", "role": "CTO"}

"${newIntroduction}"
→
```

**SQL generation**
```
Generate SQL from natural language.

"Find all users who signed up in the last 30 days"
→ SELECT * FROM users WHERE created_at >= NOW() - INTERVAL '30 days';

"Count orders per customer, only show customers with more than 5 orders"
→ SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;

"${naturalLanguageRequest}"
→
```

## Choosing good examples

✅ **Do**
- Cover the range of cases you'll actually see, including edge cases
- Keep input/output format identical across all examples
- Use diverse examples — not three near-duplicates
- Stop at 3–5; returns diminish fast and tokens add cost

❌ **Don't**
```javascript
// All examples are the same class — model never learns the boundary
examples = [
  { input: "Great!", output: "positive" },
  { input: "Wonderful!", output: "positive" },
  { input: "Amazing!", output: "positive" },
];
```

## Dynamic few-shot (retrieval-based)

Instead of hardcoding examples, retrieve the ones most similar to the new input from an example bank — higher accuracy than static examples, and the bank can grow over time:

```javascript
async function dynamicFewShot(userInput, task) {
  const inputEmbedding = await getEmbedding(userInput);
  const similar = await vectorDB.search({
    vector: inputEmbedding,
    topK: 3,
    filter: { type: 'labeled_example' },
  });
  return buildFewShotPrompt(
    similar.map(e => ({ input: e.input, output: e.label })),
    userInput,
    task
  );
}
```

## 🔗 Related
- [01-zero-shot-prompting.md](./01-zero-shot-prompting.md)
- [03-chain-of-thought.md](./03-chain-of-thought.md) — combine as "few-shot CoT" for reasoning tasks
- [04-prompt-patterns](../04-prompt-patterns/README.md) — more few-shot-ready templates
