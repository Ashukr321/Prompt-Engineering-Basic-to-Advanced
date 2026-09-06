# 🧩 Claude Code Skills — `SKILL.md` and `reference.md`

> Prompt engineering doesn't stop at a single API call — Claude Code (and agentic tools generally) extend it into **skills**: packaged, reusable instruction sets the agent loads on demand instead of keeping every capability in context all the time.

---

## The problem skills solve

A system prompt (see [05-system-prompts](../05-system-prompts/README.md)) is *always* in context, on *every* turn. That's fine for a handful of core rules — it doesn't scale to hundreds of specialized workflows ("how to review a PDF", "how to deploy this project", "our team's commit-message style"). Stuffing all of that into one system prompt wastes tokens on every single turn, most of which are irrelevant to the current request.

**Skills fix this with progressive disclosure:** only a one-line name + description sits in context by default. The full instructions load only when the task actually matches — the same trick behind lazy-loading in software, applied to prompts.

## Anatomy of a skill

```
my-skill/
├── SKILL.md          ← required: frontmatter + core instructions
├── reference.md       ← optional: detail loaded only when needed
├── examples.md         ← optional: worked examples
└── scripts/            ← optional: helper scripts the skill can run
    └── validate.py
```

### `SKILL.md`

The entry point. It has two parts:

**1. YAML frontmatter** — this is the only part that's *always* resident in context (as one line in a skill listing), so it has to earn triggering on description alone:

```yaml
---
name: pdf-form-filler
description: Fill and flatten PDF forms from structured data. Use when the user wants to fill a PDF form, generate a filled PDF, or asks to populate form fields from a spreadsheet or JSON.
---
```

The `description` is doing real prompt-engineering work — it's a few-shot-style trigger condition, written the way you'd write a [classification prompt](../04-prompt-patterns/README.md#2-classification): specific enough to fire on the right requests, not so broad it fires on everything PDF-adjacent.

**2. Body** — the actual instructions, loaded into context *only once the skill is invoked*:

```markdown
# PDF Form Filler

## When invoked
1. Read the target PDF's form fields with `scripts/inspect.py <file>`
2. Map the user's data to field names — ask if a mapping is ambiguous
3. Fill fields with `scripts/fill.py <file> <data.json>`
4. Flatten the result unless the user wants the form still editable

For the full list of supported field types and edge cases, see `reference.md`.
```

Notice the last line: the body itself stays short and points *further* — that's the same progressive-disclosure idea applied one level deeper.

### `reference.md`

Supporting detail that would bloat `SKILL.md` if always loaded — full API references, exhaustive edge-case tables, schema definitions, style guides. It's **not loaded automatically**; the skill's own instructions tell the agent when to open it ("for the full schema, see reference.md"). This keeps the common case cheap and the rare, detailed case still fully available.

```markdown
# Reference: Supported PDF Field Types

| Type | Fill behavior | Notes |
|---|---|---|
| Text | Direct string assignment | Respects maxLength if set |
| Checkbox | boolean → /Yes or /Off | Field name must match exactly |
| Radio group | Value must match one export value | Case-sensitive |
| Dropdown | Value must exist in the field's option list | Otherwise fails silently in some readers |
...
```

Other supporting files (`examples.md`, `troubleshooting.md`) follow the same pattern — named for what they hold, referenced from `SKILL.md`, loaded only on demand.

## Why this is a prompt-engineering technique, not just a file format

Every principle from this repo applies *inside* a skill:
- The `description` field is a [classification prompt](../04-prompt-patterns/README.md#2-classification) in disguise — it decides whether the skill fires.
- The body is a [system prompt](../05-system-prompts/README.md) scoped to one task instead of the whole session.
- Splitting `SKILL.md` from `reference.md` is [prompt optimization](../06-prompt-optimization/README.md#4-cut-tokens-without-cutting-quality) — pay the token cost only for what's relevant.
- A skill that calls other skills or tools in sequence is [prompt chaining](../03-advanced-techniques/01-prompt-chaining.md) at the agent level.

## Where to get pre-built skills

[aitmpl.com](https://aitmpl.com/) is a community marketplace of ready-made Claude Code components — skills, agents, slash commands, MCP integrations, hooks, and plugins — that you can browse, inspect, and install instead of writing from scratch. Treat anything installed from there the way you'd treat a new dependency: read the `SKILL.md` before trusting it with file access or shell commands.

## Writing your own

1. Start minimal — a `SKILL.md` with just frontmatter + body is a complete, valid skill.
2. Write the `description` like a trigger condition, not a summary — include the phrases a user would actually type.
3. Only split out `reference.md` once `SKILL.md` is getting long enough that most invocations don't need most of it.
4. Test triggering on ambiguous phrasing, not just the obvious case — same discipline as the eval sets in [06-prompt-optimization](../06-prompt-optimization/README.md#2-build-an-eval-set-before-you-optimize-further).

## 🔗 Related
- [../05-system-prompts/README.md](../05-system-prompts/README.md) — the always-on counterpart to a skill's on-demand loading
- [../06-prompt-optimization/README.md](../06-prompt-optimization/README.md) — the token-budgeting logic behind progressive disclosure
- [../08-resources/README.md](../08-resources/README.md) — link to aitmpl.com and other sources
