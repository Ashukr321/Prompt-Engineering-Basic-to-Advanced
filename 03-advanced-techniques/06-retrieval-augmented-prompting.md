# Retrieval-Augmented Prompting (RAG)

> Inject relevant external context — your own documents, a vector search result, an API response — into the prompt so the model answers from real data instead of parametric memory.

---

## Why RAG is a prompting technique, not just infrastructure

The retrieval/vector-DB machinery is plumbing. The prompt engineering part is: *how do you structure retrieved context so the model actually grounds its answer in it, cites it correctly, and refuses when the context doesn't cover the question?* Bad prompting can waste perfectly good retrieval.

## Minimal pattern

```javascript
async function ragAnswer(question, vectorDB) {
  const chunks = await vectorDB.search({ query: question, topK: 4 });

  const prompt = `
Answer the question using ONLY the context below.
If the answer isn't in the context, say "I don't have enough information to answer this."
Cite which source number you used, e.g. [1].

Context:
${chunks.map((c, i) => `[${i + 1}] ${c.text}`).join('\n\n')}

Question: ${question}
`;

  return llm.chat({ messages: [{ role: 'user', content: prompt }] });
}
```

## Structuring context well

Order and framing of retrieved chunks affects answer quality:

```javascript
// ✅ Numbered, source-attributed, most relevant first
`[1] (source: pricing-docs.md) Plans start at $29/mo...
[2] (source: faq.md) Annual billing gives a 20% discount...`

// ❌ Unattributed wall of text — model can't cite, can't tell what's authoritative
`Plans start at $29/mo... Annual billing gives a 20% discount...`
```

## Forcing grounding, not blending with pretrained knowledge

This is the single most common RAG prompting bug: the model quietly fills gaps with its own (possibly outdated or wrong) knowledge instead of the retrieved context.

```javascript
const strictGroundingPrompt = `
You must answer using ONLY the provided context. Do not use any
outside knowledge, even if you're confident it's correct.
If the context is insufficient or contradictory, say so explicitly
rather than resolving the contradiction yourself.
`;
```

## Real example: support bot over product docs

```javascript
const systemPrompt = `
You are a support assistant for ${PRODUCT_NAME}.
Answer using only the documentation context provided below.
If a question needs account-specific info you don't have, say so and
suggest contacting support@company.com — never guess at account details.

Documentation:
${retrievedDocs}
`;
```

## RAG vs fine-tuning vs long context — when to use which

| Approach | Best for | Weakness |
|---|---|---|
| RAG | Frequently changing knowledge, large corpora, need for citations | Retrieval quality caps answer quality |
| Long context (dump everything in) | Small, static corpora that fit the context window | Expensive per call, no filtering of irrelevant content |
| Fine-tuning | Teaching style/format/behavior, not facts | Wrong tool for fast-changing facts — bakes in a snapshot |

## 🔗 Related
- [../04-prompt-patterns/README.md](../04-prompt-patterns/README.md) — the "answer from context only" pattern in template form
- [../06-prompt-optimization/README.md](../06-prompt-optimization/README.md) — prompt caching for large, reused context blocks
