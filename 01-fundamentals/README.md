# 01 · Fundamentals

> Prompt engineering is the practice of crafting inputs so a language model reliably produces the output you want. It works because models are non-deterministic — the same underlying question can be asked well or badly, and the gap between the two is the entire discipline.

---

## The Anatomy of a Prompt

A strong prompt has up to six parts. Not every prompt needs all six — include what's relevant.

```
┌──────────────────────────────────────────────────────────┐
│ 1. ROLE        "You are a senior React developer."       │
│ 2. CONTEXT     "The project uses TypeScript + Vite."     │
│ 3. TASK        "Review this component for issues."       │
│ 4. INPUT       ```jsx [code here] ```                     │
│ 5. FORMAT      "Return a numbered list of issues."        │
│ 6. CONSTRAINT  "Max 5 issues. Focus on bugs only."        │
└──────────────────────────────────────────────────────────┘
```

## From bad to excellent

```
❌ "Make this better"
   → No criteria for "better."

⚠️  "Improve this email"
   → Still vague — improve how?

✅ "Rewrite this sales email to be under 100 words, active voice,
   ending with a clear call-to-action."

✅✅ You are an expert copywriter for a B2B SaaS company.
    Rewrite the following cold email to:
    - Be under 100 words
    - Open with a pain point, not a compliment
    - Highlight ONE benefit, not several
    - End with a low-commitment CTA ("Open to a 15-min call?")

    Email: [content here]
```

## The RCTF Framework

Role, Context, Task, Format — a minimal, reusable skeleton:

```javascript
const buildPrompt = ({ role, context, task, format }) => `
${role ? `You are ${role}.` : ''}
${context ? `Context: ${context}` : ''}

Task: ${task}

${format ? `Format your response as: ${format}` : ''}
`.trim();

buildPrompt({
  role: "a data analyst specializing in e-commerce",
  context: "50,000 monthly active users, sells electronics",
  task: "Analyze this CSV and identify the top 3 trends",
  format: "3 bullets: trend name, evidence, business implication",
});
```

## Specifying output format — always

```javascript
"Return only valid JSON with keys: title, summary, tags[]"
"Format as a markdown table with columns: Feature | Option A | Option B"
"Return exactly 5 numbered items, no other text"
"Return only the code, no explanation before or after"
```
JSON is the most reliable format for anything you parse programmatically — it fails loudly (parse error) instead of silently (wrong shape).

## Roles change output, not just tone

```
Without role: "Explain quantum computing"
→ generic, unfocused

With role: "You are a CS teacher explaining to first-year students.
Use everyday analogies. Avoid math."
→ targeted, appropriately scoped
```

## Handling uncertainty

Tell the model what to do when it doesn't know — otherwise it guesses confidently:

```javascript
const safePrompt = `
Answer using ONLY the provided context.
If the answer isn't in the context, respond exactly:
"I don't have enough information to answer this."
Never make up information.

Context: ${context}
Question: ${question}
`;
```

## Iterate — don't expect the first draft to work

```
v1: "Summarize this article"                    → too long, generic
v2: "Summarize in 3 bullets"                    → better, still vague
v3: "3 bullets, each: 1 insight + 1 business
     implication, max 20 words each"             → ✅ save as a template
```

## Common mistakes

| Mistake | Example | Fix |
|---|---|---|
| Too vague | "Make it better" | Define what "better" means |
| No output format | "Analyze this" | "Return as JSON / table / bullets" |
| Too many tasks | "Summarize, translate, reformat, score" | One task per prompt — see [prompt chaining](../03-advanced-techniques/01-prompt-chaining.md) |
| No context | "Fix this bug" | Include the error message + code |
| Assumed domain knowledge | "Update the schema" | Paste the actual schema |
| No expectations set | "Write a function" | Specify language, style, edge cases |

## 🔗 Next
- [02-core-techniques](../02-core-techniques/) — zero-shot, few-shot, CoT, roles
- [06-prompt-optimization](../06-prompt-optimization/README.md) — turning a working prompt into a reliable one
