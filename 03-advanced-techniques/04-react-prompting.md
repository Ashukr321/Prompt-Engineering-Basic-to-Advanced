# ReAct Prompting (Reason + Act)

> Interleave reasoning with tool calls: the model thinks, decides what action to take, observes the result, and repeats — the core loop behind almost every AI agent, including Claude Code itself.

---

## The loop

```
Thought: I need to know the current weather to answer this.
Action: call_weather_api(city="London")
Observation: {"temp": 14, "condition": "rain"}
Thought: It's 14°C and raining, so I should recommend a jacket.
Answer: It's 14°C and raining in London — bring a waterproof jacket.
```

Each `Thought` narrows what the model does next; each `Observation` is real data injected back into context, which is what lets ReAct correct course instead of hallucinating an answer.

## Why it beats plain CoT for agent tasks

Plain CoT reasons from what the model *already knows* — it can't look anything up mid-reasoning. ReAct reasons, then pauses to *act* (call a tool, run a query, read a file), and only continues once it has a real observation. This is why it's the base pattern for tool-using agents rather than one-shot Q&A.

## Prompt template

```javascript
const reactSystemPrompt = `
You solve problems using this loop:
Thought: reason about what to do next
Action: one of [${toolNames.join(', ')}], with input
Observation: (filled in by the system after the action runs)
... repeat Thought/Action/Observation as needed ...
Answer: your final answer, once you have enough information

Only take one action at a time. Wait for the Observation before continuing.
`;

async function reactLoop(question, tools, maxSteps = 6) {
  const messages = [
    { role: 'system', content: reactSystemPrompt },
    { role: 'user', content: question },
  ];

  for (let i = 0; i < maxSteps; i++) {
    const response = await llm.chat({ messages, stop: ['Observation:'] });
    messages.push({ role: 'assistant', content: response });

    if (response.includes('Answer:')) {
      return response.match(/Answer:\s*(.+)/s)[1].trim();
    }

    const actionMatch = response.match(/Action:\s*(\w+)\((.*)\)/);
    if (!actionMatch) break;

    const [, toolName, args] = actionMatch;
    const observation = await tools[toolName](args);
    messages.push({ role: 'user', content: `Observation: ${JSON.stringify(observation)}` });
  }

  throw new Error('Max steps reached without a final answer');
}
```

## Real use case: a code-fixing agent

```javascript
const tools = {
  read_file: (path) => fs.readFileSync(path, 'utf8'),
  run_tests: () => execSync('npm test').toString(),
  write_file: ({ path, content }) => fs.writeFileSync(path, content),
};

await reactLoop(
  "The tests in tests/auth.test.js are failing. Find and fix the bug.",
  tools
);
// Thought: I should look at the failing test first.
// Action: read_file(path="tests/auth.test.js")
// Observation: "...test expects hashPassword to return a 60-char string..."
// Thought: Now check the implementation.
// Action: read_file(path="src/auth.js")
// ...
// Answer: Fixed — hashPassword was truncating the salt. Tests now pass.
```

## Guardrails that matter in practice

- **Cap the step count** — a stuck loop otherwise runs (and bills) forever.
- **Validate tool arguments before executing** — the model can hallucinate a plausible-looking but invalid call.
- **Log every Thought/Action/Observation** — this is your only debugging trail when an agent goes wrong.

## 🔗 Related
- [01-prompt-chaining.md](./01-prompt-chaining.md) — ReAct is chaining where the "next prompt" depends on a tool result
- [05-meta-prompting.md](./05-meta-prompting.md) — prompting the model to design its own tool-use plan first
