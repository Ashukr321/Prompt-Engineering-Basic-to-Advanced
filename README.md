<p align="center">
  <img src="./assets/banner.svg" alt="Complete Prompt Engineering: Basic to Advanced" width="100%">
</p>

# 🧠 Complete Prompt Engineering: Basic to Advanced

> A single, practical reference for writing prompts that reliably produce good output — from your first "explain X" prompt to production system prompts, agentic patterns, and Claude Code skills.

This repo is organized as a learning path. Folders are numbered in the order you'd realistically want to learn them; each one stands on its own if you already know the basics.

---

## 📂 Project Architecture

```
Prompt-Engineering-Basic-to-Advanced/
├── 01-fundamentals/
│   └── README.md                          # Anatomy of a prompt, RCTF framework, quality scale
├── 02-core-techniques/
│   ├── 01-zero-shot-prompting.md
│   ├── 02-few-shot-prompting.md
│   ├── 03-chain-of-thought.md
│   └── 04-role-persona-prompting.md
├── 03-advanced-techniques/
│   ├── 01-prompt-chaining.md
│   ├── 02-self-consistency.md
│   ├── 03-tree-of-thoughts.md
│   ├── 04-react-prompting.md
│   ├── 05-meta-prompting.md
│   └── 06-retrieval-augmented-prompting.md
├── 04-prompt-patterns/
│   └── README.md                          # Copy-paste templates: extraction, classification, SQL gen, review
├── 05-system-prompts/
│   └── README.md                          # Persona, guardrails, role hierarchy, protecting the system prompt
├── 06-prompt-optimization/
│   └── README.md                          # Versioning, evals, token cost, A/B testing, consistency
├── 07-claude-code-skills/
│   └── README.md                          # SKILL.md, reference.md, progressive disclosure
├── 08-resources/
│   └── README.md                          # External references and further reading
├── INTERVIEW_QUESTIONS.md                 # 70+ questions, 5 sections, no answers
├── KEY_TERMINOLOGIES.md                   # 100+ terms across 10 categories
├── PLAYLIST_PLAN.md                       # 48-lecture, 10-module YouTube playlist plan
├── LICENSE                                # MIT
└── README.md
```

---

## ✅ Prerequisites

You don't need to be an ML engineer. You do need:

1. Comfort writing clear, unambiguous English instructions (technical writing, not poetry)
2. Basic understanding of how LLMs behave — they predict likely text, they don't "know" or "check" facts
3. Any programming exposure, enough to eventually call a model's API from a script
4. Basic JSON and Markdown familiarity — most structured-output patterns lean on both
5. Command-line basics (`git clone`, running a script) to work through `practice/` and `projects/`
6. Patience to iterate — a prompt that fails once is a data point, not a dead end
7. (Helpful, not required) exposure to REST APIs / HTTP requests, needed for the project builds in Module 9
8. (Helpful, not required) what "context window" and "training data" mean — covered from zero in [01-fundamentals](./01-fundamentals/README.md) anyway

---

## 🔥 The Problem

What happens if you skip this and just "wing it" with an LLM?

1. **Vague prompts return vague answers** — "make this better" has no criteria, so you get generic output and no idea what to change
2. **Wasted spend re-rolling** — hitting "regenerate" repeatedly instead of fixing the prompt that caused the bad output
3. **Silent hallucination** — an answer that *reads* confident and correct, and isn't, because nothing told the model what to do when unsure
4. **Format drift breaks your code** — JSON one response, a paragraph the next, and your downstream parser crashes in production
5. **A system prompt anyone can override** — no role hierarchy, no guardrails, so users trivially extract or bypass your instructions
6. **No way to compare changes** — every "is this prompt better?" question answered by eyeballing two outputs instead of an eval set
7. **One giant prompt doing five jobs** — summarize, translate, and reformat in one shot, and all three come out worse than if chained
8. **Zero reusable patterns** — re-deriving the same extraction/classification prompt from scratch in every new project
9. **Debugging by staring at the output** — no visibility into *why* a multi-step reasoning chain broke, because there was no chain, just one prompt
10. **Building "agent" features blind** — reaching for tool-calling or ReAct-style prompting without knowing when it's actually the right tool, or overkill

---

## 💡 What is Prompt Engineering?

Prompt engineering is the practice of designing the input you give a language model so it reliably produces the output you want. It's not a programming language — it's closer to precise technical writing plus an experimental method: you form a hypothesis about what will make the model behave better, test it, and keep what works. Because the same model can produce wildly different quality output depending only on phrasing, structure, and examples, prompt engineering is often the highest-leverage skill in building anything on top of an LLM. It matters at every scale, from a one-off ChatGPT question to a production system prompt serving millions of requests.

---

## 🕰️ Evolution / History Timeline

| When | Milestone | Problem It Solved | Limitation That Remained |
|---|---|---|---|
| 2020 | GPT-3 few-shot prompting ("Language Models are Few-Shot Learners") | Task-specific fine-tuning required labeled data for every new task | Outputs stayed fragile — small wording changes could flip the answer |
| 2021–2022 | Prompt-tuning / soft prompts (academic research) | Squeezed more consistent task performance without full fine-tuning | Needed gradient access to the model — not usable through an API alone |
| Jan 2022 | Chain-of-Thought prompting ("let's think step by step") | Multi-step reasoning and math tasks that one-shot answers failed | Still a single pass — one wrong early step derailed the whole answer |
| 2022 | InstructGPT / RLHF-tuned models | Needing carefully hand-crafted few-shot examples for basic instructions | Instruction-following improved, but deep multi-step reasoning didn't automatically follow |
| Nov 2022 | ChatGPT launch | Made prompting accessible outside research labs; system prompts became a mainstream concept | No built-in way to ground answers in your own private data |
| 2022–2023 | ReAct prompting (reason + act) | Let models take real actions (search, calculators, APIs) instead of only generating text | Every tool still needed a hand-written prompt describing it |
| 2023 | Retrieval-Augmented Generation (RAG) prompting patterns | Hallucination on facts outside the model's training data | Retrieval quality became the new bottleneck — garbage in, garbage out |
| 2023 | Native function calling / structured tool-use APIs | Fragile "please respond with only JSON" prompting for tool use | Still required well-written tool descriptions — itself a prompting skill |
| 2024 | Long-context models (100K–1M+ tokens) | Needing to manually chunk and summarize context to fit a small window | "Lost in the middle" — more context isn't automatically better-used context |
| 2024–2025 | Native extended-thinking / reasoning models | Manually prompting "think step by step" for hard problems | Slower and costlier per response; still needs a well-scoped task to reason about |
| 2025 | Agent Skills (`SKILL.md`, Claude Code) | Copy-pasting the same system-prompt patterns across every new project | Skill scope creep and bloated context if progressive disclosure isn't followed |

---

## 📚 Topic Areas

| Topic | What It Covers | Difficulty | Why It Matters | Key Concepts |
|---|---|---|---|---|
| [01-fundamentals](./01-fundamentals/README.md) | Prompt anatomy, the RCTF framework, the prompt quality scale | Beginner | Everything else in this repo builds on getting these right first | Role, Context, Task, Format |
| [02-core-techniques](./02-core-techniques/) | Zero-shot, few-shot, chain-of-thought, role/persona prompting | Beginner–Intermediate | The everyday toolkit for 80% of prompting tasks | Zero-Shot, Few-Shot, CoT, Persona |
| [03-advanced-techniques](./03-advanced-techniques/) | Prompt chaining, self-consistency, tree-of-thoughts, ReAct, meta-prompting, RAG | Intermediate–Advanced | Needed for anything multi-step, agentic, or reasoning-heavy | Chaining, Self-Consistency, ToT, ReAct, RAG |
| [04-prompt-patterns](./04-prompt-patterns/README.md) | Copy-paste templates for extraction, classification, review, SQL generation | Intermediate | Turns technique into shippable, reusable prompts | Extraction Pattern, Classification Pattern |
| [05-system-prompts](./05-system-prompts/README.md) | Persona design, guardrails, role hierarchy, protecting the system prompt | Intermediate–Advanced | The difference between a demo and a production-safe assistant | System Role, Guardrails, Role Hierarchy |
| [06-prompt-optimization](./06-prompt-optimization/README.md) | Versioning, evals, token cost, A/B testing, consistency debugging | Advanced | Prompts that aren't measured tend to silently regress | Eval Set, A/B Test, Token Budget |
| [07-claude-code-skills](./07-claude-code-skills/README.md) | `SKILL.md`, `reference.md`, progressive disclosure, writing your own skill | Advanced | Packages prompting knowledge into reusable, loadable tools | SKILL.md, Progressive Disclosure |
| [08-resources](./08-resources/README.md) | External references this repo draws from, further reading | All levels | Where to go deeper once the repo itself isn't enough | — |
| [PLAYLIST_PLAN.md](./PLAYLIST_PLAN.md) | 48-lecture course structure, real-world projects, interview prep | All levels | Maps every topic above to a watchable, sequenced curriculum | Module, Lecture |

---

## 🧾 Complete Concept Reference

| Concept | Category | Description | When To Use |
|---|---|---|---|
| System Prompt | Structure | Standing instructions set once, outside the conversation turns | Anytime behavior must hold consistently across an entire session |
| Role / Persona | Structure | Assigning the model an identity that shifts vocabulary, depth, or focus | When a role measurably changes the answer, not as decoration |
| Context | Structure | Background information the task depends on | Whenever the task can't be answered from the instruction alone |
| Output Format Spec | Structure | Explicitly naming JSON, a table, a fixed schema, etc. | Any time output feeds into code, not just a human reader |
| Zero-Shot Prompting | Core Technique | Asking directly, no examples given | Simple, well-known tasks the model already generalizes well |
| Few-Shot Prompting | Core Technique | 2–5 input/output examples embedded in the prompt | Tasks defined more by pattern/style than by rules |
| Chain-of-Thought (CoT) | Core Technique | Instructing the model to reason step by step before answering | Math, logic, multi-step reasoning tasks |
| Self-Consistency | Advanced Technique | Sampling multiple reasoning paths and taking the majority answer | High-stakes reasoning where one CoT pass is unreliable |
| Tree of Thoughts (ToT) | Advanced Technique | Exploring and pruning multiple reasoning branches, not one linear chain | Search/planning-style problems with many candidate paths |
| Prompt Chaining | Advanced Technique | Splitting one task into a pipeline of smaller, focused prompts | Any task combining more than one distinct operation |
| ReAct Prompting | Advanced Technique | Interleaving reasoning steps with tool calls and observations | Agentic tasks that need real actions, not just text |
| Meta-Prompting | Advanced Technique | Using a prompt to generate or refine other prompts | Bootstrapping or scaling prompt creation itself |
| Retrieval-Augmented Prompting (RAG) | Advanced Technique | Grounding a prompt in retrieved documents instead of model memory | Facts that must be current or private, not memorized |
| Extraction Pattern | Prompt Pattern | Pulling structured fields out of unstructured text | Turning documents/emails/tickets into structured data |
| Classification Pattern | Prompt Pattern | Assigning input to one of a fixed set of categories | Routing, tagging, moderation at scale |
| Guardrail | System Prompt Design | An explicit boundary on what the model will or won't do | Any user-facing deployment |
| Role Hierarchy | System Prompt Design | System instructions outrank user instructions, which outrank tool output | Preventing prompt injection and instruction override |
| Prompt Injection | Security | Untrusted input crafted to override the system prompt's intent | Threat-model anything that ingests third-party text |
| Eval Set | Optimization | A fixed set of test inputs with expected properties, run against prompt changes | Before claiming a prompt change is "better" |
| A/B Testing (Prompts) | Optimization | Comparing two prompt variants against the same eval set or live traffic | Choosing between competing prompt designs with data |
| Token Budget | Optimization | The cost/latency tradeoff of prompt length | Any prompt run at scale or with a tight latency requirement |
| Temperature | Model Parameter | Controls randomness of the model's sampling | Lower for deterministic/factual tasks, higher for creative ones |
| SKILL.md | Claude Code | A packaged, loadable instruction set with its own trigger description | Bundling a repeatable workflow so Claude Code loads it on demand |
| Progressive Disclosure | Claude Code | Loading only a skill's summary until its detail is actually needed | Keeping a skill's context footprint small |
| Tool Use / Function Calling | Agentic | The model outputs a structured call to an external tool instead of prose | Any task requiring real data or side effects, not just generation |
| Multi-Agent Prompting | Agentic | Coordinating more than one prompt loop toward a shared goal | Tasks too large or too parallel for one prompt loop |

---

## ❌ Top 10 Mistakes Beginners Make

1. Writing vague, criteria-free requests ("make it better") instead of specifying what "better" means
2. Never naming the output format explicitly, then being surprised parsing breaks
3. Adding a role/persona that doesn't actually change vocabulary or depth — pure decoration
4. Cramming multiple unrelated tasks into a single prompt instead of chaining them
5. Shipping without testing edge cases or adversarial inputs
6. Never telling the model what to do when it doesn't know — inviting confident fabrication
7. Treating the first draft as final instead of versioning and iterating like code
8. Confusing "more context" with "better context" and dumping irrelevant text into the prompt
9. Never separating system instructions from user input, making the system prompt trivially overridable
10. Judging "is this prompt better?" by eyeballing two outputs instead of running an eval set

---

## 🚀 Getting Started

No build step, no dependencies — this is a Markdown course plus self-contained HTML tools.

```bash
git clone https://github.com/Ashukr321/Prompt-Engineering-Basic-to-Advanced.git
cd Prompt-Engineering-Basic-to-Advanced
```

- Start reading at [01-fundamentals](./01-fundamentals/README.md)
- Open any file in `youtube-thumbnails/` directly in a browser — each `template-*.html` is a standalone thumbnail generator, no server or install required
- Work through `practice/` and `projects/` as you complete each module in [PLAYLIST_PLAN.md](./PLAYLIST_PLAN.md)

---

## 🗺️ Where to Start

- New to this? Start at [01-fundamentals](./01-fundamentals/README.md), then [02-core-techniques](./02-core-techniques/)
- Building an LLM feature? Skip to [04-prompt-patterns](./04-prompt-patterns/README.md) and [06-prompt-optimization](./06-prompt-optimization/README.md)
- Building an AI agent (multi-step, tool-using)? Go straight to [03-advanced-techniques](./03-advanced-techniques/)
- Building for Claude Code (agents/skills/plugins)? Go to [07-claude-code-skills](./07-claude-code-skills/README.md)
- Prepping for an interview? See [INTERVIEW_QUESTIONS.md](./INTERVIEW_QUESTIONS.md)

## 🔗 Built On

Synthesized from Google Cloud's ["What is prompt engineering?"](https://cloud.google.com/discover/what-is-prompt-engineering), IBM's ["Prompt engineering"](https://www.ibm.com/think/topics/prompt-engineering), OpenAI's [prompt engineering guide](https://developers.openai.com/api/docs/guides/prompt-engineering), and templates from [aitmpl.com](https://aitmpl.com/) — see [08-resources](./08-resources/README.md) for how each is used.

---

## 👤 Author

**Ashutosh Kumar** — Full Stack Developer
🏆 GDG Patna Web Hackathon Winner
GitHub: [@Ashukr321](https://github.com/Ashukr321)
Portfolio: [devashu.tech](https://devashu.tech)

## 📄 License

MIT — see [LICENSE](./LICENSE)

## 📝 GitHub Description

> A complete, hands-on path to prompt engineering — zero-shot to agentic patterns, system prompts, and Claude Code skills, with interview prep included.

## 🏷️ Keywords

`prompt-engineering` `llm` `chatgpt` `claude` `claude-code` `ai-agents` `chain-of-thought` `few-shot-learning` `system-prompts` `rag` `retrieval-augmented-generation` `react-prompting` `prompt-patterns` `ai-tutorial` `llm-tutorial` `generative-ai` `agent-skills` `prompt-optimization` `learning-path` `interview-preparation`
