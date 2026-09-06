# Prompt Chaining

> Instead of one prompt doing five things badly, use five prompts that each do one thing well — the output of each becomes the input to the next.

---

## Why chain instead of cramming

```
❌ One prompt, many tasks:
"Summarize this article, translate it to Spanish, extract the
key entities, and score its sentiment."
→ Each task gets diluted attention; quality drops on all four.

✅ Chained:
Prompt 1: Summarize → summary
Prompt 2: Translate(summary) → translated summary
Prompt 3: Extract entities(summary) → entities[]
Prompt 4: Score sentiment(summary) → score
→ Each prompt is simple, testable, and independently improvable.
```

## Basic chain implementation

```javascript
async function analyzeArticle(articleText) {
  const summary = await llm.chat({
    messages: [{ role: 'user', content: `Summarize in 3 bullets:\n${articleText}` }],
  });

  const [translated, entities, sentiment] = await Promise.all([
    llm.chat({ messages: [{ role: 'user', content: `Translate to Spanish:\n${summary}` }] }),
    llm.chat({ messages: [{ role: 'user', content: `Extract entities as JSON array:\n${summary}` }] }),
    llm.chat({ messages: [{ role: 'user', content: `Score sentiment 1-10 with one word reason:\n${summary}` }] }),
  ]);

  return { summary, translated, entities, sentiment };
}
```
Steps that don't depend on each other (translation, entities, sentiment) run in parallel — only genuine dependencies (needing the summary first) force sequencing.

## Sequential chain with validation between steps

For pipelines where a bad intermediate output should stop the chain rather than propagate:

```javascript
async function extractAndValidate(rawText, schema) {
  const extracted = await llm.chat({
    messages: [{ role: 'user', content: `Extract as JSON matching ${JSON.stringify(schema)}:\n${rawText}` }],
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(extracted);
  const missingRequired = schema.required.filter(f => !parsed[f]);
  if (missingRequired.length) {
    throw new Error(`Extraction incomplete, missing: ${missingRequired.join(', ')}`);
  }
  return parsed;
}
```

## When to chain vs. when it's overkill

**Chain when:**
- Tasks are genuinely independent (translate + classify + summarize)
- An earlier step's output needs validation before the next step runs
- You want to swap one step's model/prompt without touching the others
- Debuggability matters — you can inspect each intermediate output

**Don't chain when:**
- The whole thing is one coherent task (e.g., "rewrite this email" doesn't need 3 steps)
- Latency matters and steps must run sequentially — each round trip adds cost + time

## 🔗 Related
- [02-self-consistency.md](./02-self-consistency.md) — chaining the same prompt multiple times for consensus
- [04-react-prompting.md](./04-react-prompting.md) — chaining reasoning with tool calls
