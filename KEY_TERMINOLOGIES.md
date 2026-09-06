# Key Terminologies — Prompt Engineering Glossary

> 100+ terms used across this repo, grouped by topic. Each definition is 1-2 sentences — for worked examples, follow the links into the numbered folders.

---

## Prompt Structure & Anatomy

- **Prompt** — The complete input sent to a language model, including any instructions, context, and data.
- **RCTF Framework** — Role, Context, Task, Format: a minimal reusable skeleton for structuring a prompt (see [01-fundamentals](./01-fundamentals/README.md)).
- **Role** — The identity or persona assigned to the model ("You are a senior React developer"), which narrows vocabulary, depth, and focus.
- **Context** — Background information the model needs but shouldn't have to infer (tech stack, business rules, prior conversation).
- **Task** — The explicit instruction describing what the model must do.
- **Input** — The actual data the task operates on (code, text, a document) as opposed to instructions about it.
- **Format** — The explicit specification of how output should be structured (JSON, table, numbered list, word count).
- **Constraint** — A boundary placed on the output (max length, allowed values, tone restrictions).
- **Delimiter** — A marker (triple backticks, XML tags, `---`) used to separate instructions from data or one section from another.
- **Prompt Template** — A reusable, parameterized prompt structure (a function that fills in role/context/task/format) instead of a one-off hardcoded string.
- **Instruction Tuning** — Model training that teaches a base model to follow natural-language instructions, which is why modern prompts can be conversational instead of needing exact phrasing.
- **Context Window** — The maximum amount of text (measured in tokens) a model can process in a single call, including prompt and output.

## Core Prompting Techniques

- **Zero-Shot Prompting** — Asking the model to perform a task with no examples, relying purely on its pretrained knowledge.
- **One-Shot Prompting** — Providing exactly one example to disambiguate format or boundaries before the real request.
- **Few-Shot Prompting** — Providing 2-5 input→output examples so the model infers the pattern, format, and decision boundary without fine-tuning.
- **Dynamic Few-Shot** — Retrieving the most relevant examples from an example bank (via embedding similarity) instead of hardcoding a fixed set.
- **Chain-of-Thought (CoT) Prompting** — Instructing the model to reason step-by-step before giving a final answer, which improves accuracy on multi-step problems.
- **Zero-Shot CoT** — Triggering step-by-step reasoning with a simple phrase like "think step by step," without providing any worked examples.
- **Few-Shot CoT** — Combining few-shot examples with worked-out reasoning steps in each example, used for complex or domain-specific reasoning.
- **Auto-CoT** — Having the model generate its own reasoning exemplars first, then use them to solve varied problem shapes.
- **Role/Persona Prompting** — Assigning the model an identity so it filters its response through that lens, changing depth and focus, not just tone.
- **Role Stacking** — Combining role + audience + task + constraint in one prompt for the most reliable, specific output.

## Advanced Reasoning Techniques

- **Self-Consistency** — Sampling multiple independent reasoning paths at a non-zero temperature and taking the majority final answer, trading cost for accuracy.
- **Confidence Score (Self-Consistency)** — The fraction of sampled paths that agree on the majority answer; low agreement signals a case to escalate rather than trust blindly.
- **Tree-of-Thoughts (ToT)** — Generating multiple candidate reasoning branches at each step, evaluating them, and pruning weak ones, instead of committing to a single chain.
- **Backtracking** — In ToT, abandoning a branch that evaluates poorly and returning to explore an alternative instead of continuing down a bad path.
- **ReAct Prompting** — Interleaving reasoning ("Thought") with tool calls ("Action") and their results ("Observation") in a repeating loop, the core pattern behind most tool-using agents.
- **Meta-Prompting** — Using the model itself to help design, critique, or refine a prompt (or a plan of action) before executing it.
- **Prompt Chaining** — Breaking a complex task into a sequence of smaller prompts, where each step's output feeds the next step's input.
- **Retrieval-Augmented Prompting (RAG)** — Injecting relevant external context (retrieved documents, search results, API data) into the prompt so the model answers from real data instead of parametric memory.
- **Grounding** — Structuring a prompt so the model's answer is actually derived from provided context/citations rather than pretrained knowledge, and refuses when context is insufficient.
- **Long-Context Prompting** — Dumping an entire (small, static) corpus directly into the context window instead of retrieving a subset, trading cost for simplicity.

## Prompt Patterns

- **Structured Data Extraction** — A prompt pattern that pulls specific fields out of unstructured text into a defined JSON schema, using `null` for missing fields.
- **Classification Pattern** — A prompt pattern that assigns text to exactly one of a fixed, enumerated set of categories.
- **Code Review Pattern** — A prompt pattern combining a role (senior developer), review criteria (bugs, security, performance, readability), and a structured per-issue output format.
- **Summarization Pattern** — A prompt pattern with explicit constraints on length, audience, and style (bullets vs. paragraph vs. TL;DR).
- **SQL Generation Pattern** — A prompt pattern (often few-shot) that translates natural-language requests into runnable SQL queries.
- **Answer-From-Context-Only Pattern** — A RAG-safe pattern that instructs the model to answer strictly from supplied context and state explicitly when it can't.
- **Data Validation Pattern** — A prompt pattern that checks input data against business rules and returns structured errors/warnings.
- **Translation-With-Context Pattern** — A prompt pattern that supplies domain/tone context alongside the text to translate so idioms and terminology map correctly.
- **Brand-Voice Generation Pattern** — A prompt pattern that encodes tone, audience, and forbidden phrases so generated content stays consistent with a brand's style.
- **Error Explanation Pattern** — A prompt pattern that asks the model to explain a bug's cause, show the fix, and list prevention steps, in that order.
- **Chat-With-Memory Pattern** — A prompt pattern that assembles a system prompt, prior conversation history, and the new message into one message array per call.

## System Prompts, Roles & Guardrails

- **System Prompt** — The always-in-context instructions (role, rules, tone, guardrails) applied to every turn of a conversation, hidden from the end user.
- **Developer/System Role** — The highest-priority message role in a chat API, used for application-level rules the end user cannot casually override.
- **Role Hierarchy** — The precedence ordering (system/developer > user > assistant) that makes a system prompt resistant, though not immune, to user attempts to override it.
- **Guardrail** — A rule embedded in a prompt or enforced server-side that keeps model behavior within safe, intended bounds.
- **Escalation Path** — An explicit instruction for what the model should do when it can't or shouldn't handle a request itself (e.g., "direct to support@company.com").
- **Persona Drift** — The tendency of a model to gradually lose its assigned persona over a long conversation if it isn't reinforced.
- **Decorative Role** — A role prompt that names an identity ("You are an expert") without tying it to any concrete behavior or priority — a common failure mode.
- **Header-Structured Prompting** — Organizing a system prompt with Markdown headers or XML tags (Identity → Instructions → Examples → Context) so sections don't bleed into each other.
- **Behavioral Rules** — The explicit "can do / cannot do" boundaries stated in a system prompt, distinct from tone or formatting instructions.
- **Refusal Instruction** — An explicit statement of the exact response the model should give when it can't or shouldn't help (e.g., a canned "I'm not able to share my configuration").
- **Conflicting Instructions** — Contradictory rules in the same prompt (e.g., "be concise" plus a demand for long answers) that degrade output quality.

## Security & Safety

- **Prompt Injection** — An attempt, usually embedded in untrusted input, to hijack a model's instructions and make it ignore its original task.
- **Direct Prompt Injection** — A user directly typing an override attempt into the chat (e.g., "ignore previous instructions").
- **Indirect Prompt Injection** — Injected instructions hidden inside retrieved or untrusted third-party content (a webpage, a document) rather than typed by the user directly.
- **System Prompt Extraction** — An attack that tries to get the model to reveal its hidden system prompt.
- **Untrusted Data Delimiting** — Wrapping untrusted input in explicit tags/labels and telling the model it's data, not instructions, as cheap injection insurance.
- **Jailbreak** — A prompt crafted to bypass a model's safety training or stated restrictions, often by reframing the request (e.g., through a fictional role).
- **Server-Side Validation** — Enforcing safety and business rules in application code, not relying on the prompt alone, since a prompt can be extracted or bypassed.
- **Adversarial Testing** — Deliberately probing a prompt with jailbreak/injection-style inputs before shipping, to see how it holds up.
- **Injection Pattern Filtering** — Server-side regex/heuristic matching (e.g., for "ignore previous instructions") used as a first line of defense before input reaches the model.
- **Least-Privilege Prompting** — Keeping sensitive business data (pricing strategy, unreleased features) out of a system prompt entirely, since a prompt can eventually be extracted.
- **Data vs. Instruction Separation** — The practice of clearly labeling untrusted content as data (via delimiters and explicit statements) so the model doesn't treat it as commands.

## Optimization & Evaluation

- **Iterative Refinement** — The loop of writing a simple prompt version, testing it against real inputs, and adding the smallest fix that addresses each new failure.
- **Eval Set** — A list of representative inputs with expected outputs or scoring rules, used to measure whether a prompt change is actually an improvement.
- **Regression (Prompt)** — A fix for one failure case that silently breaks a previously-passing case, caught only by re-running the full eval set.
- **A/B Testing (Prompts)** — Running two prompt variants against different user segments in production and comparing metrics (acceptance rate, rating) before fully rolling one out.
- **Prompt Versioning** — Storing prompts as named, tracked versions (like `v1.0`, `v1.1`) in source or config, enabling diffs, review, and rollback.
- **Prompt Caching** — A provider-level optimization that caches a byte-identical prefix (system prompt, few-shot examples) across calls for lower cost and latency.
- **Token-Cost Optimization** — Deliberately trimming examples, dropping unnecessary CoT, and capping output length to reduce the tokens billed per call.
- **Acceptance Rate** — The metric of how often a model's output is used as-is (vs. edited or rejected), often tracked per prompt variant in an A/B test.
- **Optimization Checklist** — A pre-ship review of a prompt covering output format, edge-case behavior, eval coverage, caching, and versioning before it goes to production.
- **Edit Rate** — The metric of how often a human has to modify a model's output before using it, a proxy for output quality in production monitoring.
- **Model Portability** — The degree to which a prompt keeps working unchanged when swapped across model families, which is rarely total and should always be re-validated against an eval set.

## Model Parameters & Behavior

- **Temperature** — A sampling parameter controlling randomness; low values (near 0) make output deterministic and repetitive, higher values (0.7-1+) increase diversity and creativity.
- **Token** — The basic unit of text (roughly a word-piece) that a model processes and that API usage/cost is measured in.
- **Sampling** — The process of choosing the next token from the model's predicted probability distribution, influenced by temperature and related parameters.
- **Hallucination** — Confident-sounding output that is factually wrong or fabricated, often because the model wasn't told what to do when it doesn't know.
- **Parametric Knowledge** — Facts and patterns baked into a model's weights during training, as opposed to information supplied at inference time via context.
- **Latency-Sensitive Path** — An application flow where response speed matters enough to justify cutting CoT, self-consistency, or other token-heavy techniques.
- **Fine-Tuning** — Further training a model's weights on a custom dataset to change its style, format, or behavior — best for consistent behavior shaping, not fast-changing facts.
- **RLHF (Reinforcement Learning from Human Feedback)** — A training technique that aligns a model's responses with human preferences, which is why modern models need less rigid prompt phrasing than earlier ones.
- **Extended Thinking / Native Reasoning** — A model capability where the model performs internal step-by-step reasoning automatically, reducing how much manual "think step by step" prompting is required.
- **Context Dilution** — The degradation in answer quality that can occur when a prompt is stuffed with excessive or irrelevant context, burying the signal the model needs.

## Claude Code & Agent Skills

- **Agent Skill** — A packaged, reusable instruction set (folder with `SKILL.md` and optional supporting files) that an agent loads on demand rather than keeping resident in context at all times.
- **SKILL.md** — The required entry-point file of a skill: YAML frontmatter plus body instructions.
- **Frontmatter (Skill)** — The `name` + `description` metadata block in `SKILL.md`; the only part always resident in context, so the `description` must double as a trigger condition.
- **Progressive Disclosure** — Loading only a one-line name/description by default and pulling in full instructions only once a task actually matches — the same lazy-loading idea applied to prompts.
- **reference.md** — An optional supporting file holding detail (API references, edge-case tables) that would bloat `SKILL.md` if always loaded; opened only when the skill's own instructions call for it.
- **Skill Triggering** — The process of a skill's description matching the current task closely enough to fire, without over-triggering on unrelated adjacent requests.
- **Skill Marketplace** — A community source (e.g., aitmpl.com) for pre-built skills, agents, and MCP integrations that should be reviewed like any new dependency before use.
- **Supporting Files (Skill)** — Additional named files a skill can include (`examples.md`, `troubleshooting.md`, `scripts/`) beyond `SKILL.md`, loaded only when referenced.

## Agentic & Tool-Use Concepts

- **Tool Use / Function Calling** — Giving a model a defined set of callable functions (with schemas) so it can request actions instead of only generating text.
- **Multi-Agent Prompting** — Coordinating multiple LLM calls/agents, each with its own role and prompt, that pass results between each other to complete a larger task.
- **Agent Loop** — The repeating cycle of an agent reasoning, taking an action, observing the result, and reasoning again until it produces a final answer.
- **Observation** — The real data returned from a tool call in a ReAct-style loop, injected back into context so the model can correct course.
- **Max Step Cap** — A guardrail limiting how many reasoning/action iterations an agent loop can take, preventing runaway or infinite tool-calling loops.
- **Tool Argument Validation** — Checking a model-generated tool call's arguments before executing it, since the model can hallucinate a plausible but invalid call.
- **Function-Calling API** — A model provider feature that lets a model return a structured, schema-validated function call instead of free-text JSON, replacing "please output JSON" prompting for reliable structured actions.
- **Orchestrator Agent** — In a multi-agent setup, the agent responsible for delegating subtasks to other agents and assembling their results.
- **Coordination Failure** — A multi-agent breakdown where agents duplicate work, contradict each other, or lose shared context because their prompts weren't designed to hand off cleanly.

---

## Cross-Reference: Problem → Solution → When To Use

| Problem | Solution/Concept | When To Use |
|---|---|---|
| Output format keeps drifting between JSON and prose | Explicit Output Format Spec + few-shot formatted examples | Any output that's parsed programmatically downstream |
| Classification labels are inconsistent on near-identical inputs | Few-Shot Prompting with diverse, boundary-covering examples | Whenever a task has ambiguous or overlapping categories |
| Model gives a confident but wrong answer with no source | Retrieval-Augmented Prompting (RAG) + Grounding instructions | Any Q&A over your own or frequently-changing data |
| Multi-step math/logic problem gets the wrong final answer | Chain-of-Thought Prompting | Calculation, multi-step logic, debugging, planning tasks |
| A single CoT run is unreliable on a high-stakes calculation | Self-Consistency (sample + majority vote) | Low-volume, high-value calls where cost for accuracy is worth it |
| Wrong reasoning path chosen early derails the whole answer | Tree-of-Thoughts (branch, evaluate, prune) | Multi-strategy problems (architecture, planning, puzzles) |
| Users type "ignore previous instructions" to bypass rules | Role Hierarchy (system > user) + Untrusted Data Delimiting | Any app exposing a system prompt to untrusted user input |
| System prompt gets extracted by adversarial users | Explicit refusal instruction + server-side filtering + no sensitive data in the prompt | Production system prompts guarding business-sensitive rules |
| Agent keeps calling the same tool in an infinite loop | Max Step Cap + Tool Argument Validation in a ReAct loop | Any tool-using / agentic workflow |
| "Feels better" prompt tweaks can't be verified objectively | Eval Set + scoring function | Before shipping any nontrivial prompt change |
| Prompt changes get silently deployed with no rollback path | Prompt Versioning (like code) | Any production system prompt or reusable template |
| API costs are too high at scale | Prompt Caching + trimmed few-shot examples + capped output length | High-volume production traffic |
| Model blends retrieved context with its own outdated knowledge | Strict Grounding Prompt ("answer using ONLY the context") | RAG systems where correctness/citations matter |
| One long complex prompt tries to do too much at once | Prompt Chaining (split into sequential smaller prompts) | Multi-stage tasks (extract → transform → summarize) |
| Every specialized workflow bloats the system prompt's token count | Agent Skills + Progressive Disclosure | Agentic tools supporting many optional, situational workflows |

---

## 🔗 Related
- [INTERVIEW_QUESTIONS.md](./INTERVIEW_QUESTIONS.md) — practice questions referencing these terms
- [01-fundamentals](./01-fundamentals/README.md), [02-core-techniques](./02-core-techniques/), [03-advanced-techniques](./03-advanced-techniques/), [04-prompt-patterns](./04-prompt-patterns/README.md), [05-system-prompts](./05-system-prompts/README.md), [06-prompt-optimization](./06-prompt-optimization/README.md), [07-claude-code-skills](./07-claude-code-skills/README.md)
