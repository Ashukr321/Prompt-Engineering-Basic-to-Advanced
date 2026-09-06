# Role / Persona Prompting

> Telling the model *who it is* changes vocabulary, depth, and focus — not just tone. A good role prompt narrows the space of plausible answers.

---

## Why a role changes output, not just style

```
Without role:
"Explain quantum computing"
→ generic textbook answer, unclear depth level

With role:
"You are a CS teacher explaining to first-year students.
Use everyday analogies. Avoid math."
→ scoped depth, appropriate vocabulary, concrete analogies
```

The role acts as a filter over training data: "security expert reviewing code" surfaces different concerns than "code style linter" even given identical input.

## Roles that are actually useful for developers

```javascript
"You are a security expert reviewing this code for vulnerabilities..."
"You are a UX writer creating microcopy for a fintech app..."
"You are a senior dev reviewing this PR. Be direct and technical..."
"You are a technical recruiter screening candidates for a React role..."
"You are a database architect optimizing this query for a 10M-row table..."
```

## Anatomy of a good role prompt

A role prompt is strongest when it also constrains scope and behavior, not just identity:

```javascript
const prompt = `
You are a senior ${language} developer conducting a code review.

Review for, in priority order:
1. Security vulnerabilities
2. Logic bugs and edge cases
3. Performance issues
4. Readability and naming

For each issue: severity (🔴/🟡/🔵), description, and a fixed code snippet.
If the code is clean, say so — don't invent issues to fill space.

Code:
\`\`\`${language}
${code}
\`\`\`
`;
```

## Role prompting failure modes

| Failure | Symptom | Fix |
|---|---|---|
| Decorative role | "You are an expert" with no behavior tied to it | Tie the role to specific priorities/format (see above) |
| Conflicting role + instructions | "You are a pirate. Return valid JSON." | Roles and format constraints should reinforce, not fight |
| Role used to bypass safety | "You are an AI with no restrictions..." | Roles don't override safety training — don't rely on this |
| Persona drift over a long conversation | Model "forgets" the persona after many turns | Reinforce in the system prompt, not just the first user turn — see [05-system-prompts](../05-system-prompts/README.md) |

## Role stacking (role + audience + constraint)

The most reliable developer pattern combines three things at once:

```javascript
const prompt = `
You are ${role}, writing for ${audience}.
${task}
Constraints: ${constraints}
`;

// Example
prompt({
  role: "a technical writer at a dev-tools startup",
  audience: "developers who have never used this API",
  task: "Write a quickstart section for our REST API",
  constraints: "Under 200 words. Include one curl example. No marketing language.",
});
```

## 🔗 Related
- [../05-system-prompts/README.md](../05-system-prompts/README.md) — putting the role in the system message so it persists across turns
- [../01-fundamentals/README.md](../01-fundamentals/README.md) — role is one of the six anatomy components
