# Prompt Engineering — Interview Questions

> 70+ questions spanning basic definitions through production-scale scenarios. Pairs with the rest of this repo — see [KEY_TERMINOLOGIES.md](./KEY_TERMINOLOGIES.md) for the terms these questions reference.

---

## Basic Level

1. What is prompt engineering, and why does the same underlying request produce different quality outputs depending on how it's phrased?
2. What is the RCTF framework (Role, Context, Task, Format)? Why does each part matter?
3. What is a system prompt, and how is it different from a user prompt?
4. What is zero-shot prompting?
5. What is few-shot prompting, and how many examples are typically enough?
6. What is one-shot prompting, and when would you use it instead of zero-shot or few-shot?
7. What is chain-of-thought (CoT) prompting?
8. What is a role/persona prompt, and what does adding one actually change in the output?
9. What is prompt injection?
10. What does "temperature" control in an LLM API call?
11. Why should you always specify an output format in a prompt?
12. What is hallucination in the context of LLMs?
13. What is retrieval-augmented generation (RAG) at a high level?
14. What is a prompt template, and why use one instead of a hardcoded string?
15. What is the difference between the system, user, and assistant roles in a chat-based LLM API?
16. What is "grounding" a model's answer, and why does it matter?
17. What is tool use / function calling in the context of an LLM?
18. What is a guardrail in a prompt-engineering context?

## Intermediate Level

1. Few-shot prompting vs fine-tuning: when does adding examples in the prompt beat training a custom model, and vice versa?
2. How does chain-of-thought prompting actually improve accuracy — what's the mechanism, not just the effect?
3. When does self-consistency outperform plain CoT, and why does it work (majority vote across independently sampled reasoning paths)?
4. Why does message role hierarchy (system > user > assistant) make a system prompt resistant, but not immune, to a user typing "ignore previous instructions"?
5. How does RAG reduce hallucination compared to relying on a model's parametric knowledge alone?
6. RAG vs long-context (dumping everything into the prompt) vs fine-tuning — what's each best suited for?
7. What's the practical difference between zero-shot CoT, few-shot CoT, and auto-CoT?
8. Why can few-shot examples silently teach the wrong decision boundary if they aren't diverse enough?
9. How would you structure a system prompt so instructions, examples, and supporting context don't interfere with each other?
10. What's the difference between prompt chaining and a single, longer prompt trying to do the same multi-step task?
11. Why is JSON generally the most reliable output format for anything you parse programmatically, compared to free-form text?
12. What's the tradeoff of adding CoT to a classification task versus leaving it zero-shot?
13. How does dynamic (retrieval-based) few-shot prompting differ from static hardcoded examples, and why can it outperform them?
14. Why does the *order* and attribution of retrieved chunks in a RAG prompt affect answer quality?
15. What is prompt caching, and why does putting static content first in a prompt matter for both cost and latency?
16. How would you detect and defend against a basic prompt injection attempt in user input before it reaches the model?
17. Why might the same prompt need to be restructured differently for a GPT-style model, a Claude-style model, and a reasoning-focused model?

## Advanced Level

1. At scale (millions of calls/day), what token-budget tradeoffs would you make between few-shot example count, CoT verbosity, and output length caps?
2. Why can tree-of-thoughts produce *worse* results than plain CoT on some tasks, despite exploring more of the solution space?
3. How would you design an eval set for a prompt change so that "feels better" becomes a measurable, regression-safe number?
4. How would you defend a system prompt against a determined extraction attack (not just "ignore previous instructions," but multi-turn, indirect, or encoded attempts)?
5. What failure modes show up in multi-agent prompting setups that don't appear in single-agent prompting (e.g., compounding errors, role confusion, context loss between agents)?
6. How does progressive disclosure in Claude Code's Agent Skills (SKILL.md + reference.md) apply the same token-economics logic as trimming few-shot examples in a single prompt?
7. What's the architectural difference between prompt chaining and a ReAct loop — where does each break down under real-world failure conditions?
8. How would you version and roll back a system prompt in production the same way you'd version application code?
9. What's the confidence signal you get from self-consistency's vote agreement rate, and how would you use it to trigger escalation to a human or a stronger model?
10. Why does over-specifying step-by-step instructions sometimes *hurt* a reasoning-focused model's performance compared to giving it a high-level goal?
11. How would you design a prompt-caching strategy across a multi-turn conversation with both static system content and growing conversation history?
12. What edge cases does a strict "answer only from context" RAG prompt fail on, and how would you handle contradictory or partially-relevant retrieved chunks?
13. How would you design a `SKILL.md` `description` field so it reliably triggers on the right requests without over-triggering on adjacent ones?
14. What's the tradeoff between validating tool-call arguments before execution versus trusting the model's output directly in an agentic loop?
15. How would you architect a multi-agent system's prompts so that one agent's hallucination doesn't propagate silently to the next agent in the chain?
16. When does adding more context to a prompt actively *reduce* answer quality (context dilution / attention dilution), and how do you counteract it?
17. How would you A/B test a system prompt change in production without contaminating results across user segments?

## Scenario-Based

1. Your classification prompt gives inconsistent labels across near-identical inputs — walk through how you'd diagnose and fix it.
2. A RAG-powered chatbot still hallucinates facts despite retrieving the correct source documents — where would you look first, and what would you change?
3. Users have found a jailbreak that gets your system prompt to reveal its own instructions — what layered defenses would you add?
4. An agentic ReAct loop keeps calling the same tool with the same arguments and never terminates — how do you fix this, both in the prompt and the surrounding harness?
5. Your downstream JSON parser intermittently fails because the model occasionally adds prose before or after the JSON — how do you make the output format reliable?
6. A summarization prompt works great on short articles but degrades badly on long ones — what would you change?
7. Your few-shot classifier's accuracy drops after you add a new, rare category to the list — how do you diagnose and fix it?
8. Stakeholders want the AI "more creative" in one flow and "more precise" in another, but you're using the same system prompt for both — how do you architect this?
9. A multi-step prompt chain works in testing but silently produces wrong final answers in production when an early step's output is malformed — how do you make the chain fail loudly instead of silently?
10. Your team wants to cut LLM API costs by 40% without a noticeable quality drop — what levers do you pull, in what order?
11. A code-review prompt is producing valid-sounding but non-existent bugs (hallucinated issues) — how do you constrain it?
12. Two team members each hand-edited the same production prompt independently and neither knows what changed — how do you prevent this going forward?

## Quick-Fire

1. What does RCTF stand for?
2. Name one technique for reducing hallucination.
3. What's the practical difference between temperature 0 and temperature 1?
4. Zero-shot or few-shot: which uses no examples at all?
5. What phrase most reliably triggers zero-shot chain-of-thought?
6. What does CoT stand for?
7. What does ToT stand for?
8. What is the majority-vote technique built on top of chain-of-thought called?
9. What does RAG stand for?
10. Name the three standard message roles in a chat completion API.
11. What file is the entry point of a Claude Code Agent Skill?
12. What is the term for loading a skill's full instructions only when needed, instead of always?
13. True or false: a role prompt can override a model's safety training.
14. What's the recommended max rough token budget for a lean system prompt mentioned in this repo?
15. Name one output format that "fails loudly" instead of silently when malformed.
16. What is the term for text that tries to hijack a model's instructions from within untrusted input?
17. Why did function-calling/tool-use APIs largely replace "please output JSON" prompting for structured actions?
18. Why did instruction-tuned/RLHF models reduce how many hand-crafted few-shot examples are typically needed?
19. Why did native extended-thinking/reasoning models reduce reliance on manual "think step by step" prompting?

---

## 🔗 Related
- [KEY_TERMINOLOGIES.md](./KEY_TERMINOLOGIES.md) — definitions for every term referenced above
- [01-fundamentals](./01-fundamentals/README.md), [02-core-techniques](./02-core-techniques/), [03-advanced-techniques](./03-advanced-techniques/), [05-system-prompts](./05-system-prompts/README.md), [06-prompt-optimization](./06-prompt-optimization/README.md), [07-claude-code-skills](./07-claude-code-skills/README.md)
