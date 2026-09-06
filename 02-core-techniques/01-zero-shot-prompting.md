# Zero-Shot Prompting

> Asking the model to do a task with no examples — just an instruction. Works when the task is common enough that the model has seen it many times during training.

---

## Definition

**Zero-shot** = the prompt contains a task description and input, but zero worked examples. The model relies entirely on pretrained knowledge to infer what a good answer looks like.

```
Classify the sentiment of this review as positive, negative, or neutral:
"The battery life is disappointing but the screen is gorgeous."
```

## When it works well

- Well-known tasks: sentiment, translation, summarization, simple classification
- Tasks where your category boundaries match common-sense usage
- Quick prototyping before you've collected examples

## When it breaks down

- Ambiguous or domain-specific categories ("classify as `tier-1` / `tier-2` support ticket" — the model doesn't know your tiers)
- Output format drifts across calls (sometimes a list, sometimes prose)
- Nuanced edge cases the model has no way to infer your preference on

→ In both failure modes, add examples. That's [few-shot prompting](./02-few-shot-prompting.md).

## Real example: quick data extraction

```javascript
const prompt = `
Extract the city and country from this address.
Return JSON: {"city": string, "country": string}

Address: "221B Baker Street, London, UK"
`;
// { "city": "London", "country": "UK" }
```

## Improving zero-shot without adding examples

Zero-shot doesn't mean "no structure" — you can still add role, format, and constraints (see [01-fundamentals](../01-fundamentals/README.md)):

```javascript
const prompt = `
You are a precise data extraction engine.
Extract the requested fields and return ONLY valid JSON.
Use null for anything not explicitly stated — never guess.

Fields: name, email, company
Text: "${text}"
`;
```

This is still zero-shot (no input/output examples), but far more reliable than a bare instruction.

## 🔗 Related
- [02-few-shot-prompting.md](./02-few-shot-prompting.md) — add examples when zero-shot is inconsistent
- [03-chain-of-thought.md](./03-chain-of-thought.md) — add reasoning steps for multi-step problems
