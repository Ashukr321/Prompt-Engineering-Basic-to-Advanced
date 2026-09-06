# Meta-Prompting

> Using a prompt to write, critique, or improve another prompt. Instead of hand-tuning a prompt by trial and error, ask the model to do the tuning.

---

## Three practical forms

### 1. Prompt generation
```javascript
const prompt = `
I need a prompt that gets an LLM to extract structured invoice data
(vendor, amount, due date, line items) from messy OCR'd text, and to
return null for anything it can't find with confidence — never guess.

Write the system prompt for this task.
`;
```

### 2. Prompt critique
```javascript
const critiquePrompt = `
Here is a prompt I'm using in production:
"""
${existingPrompt}
"""

Critique it:
1. Where is it ambiguous or underspecified?
2. What edge cases could cause inconsistent output?
3. What's missing (format spec, examples, constraints)?
Suggest a revised version.
`;
```

### 3. Prompt-to-prompt refinement loop
```javascript
async function refinePrompt(taskDescription, testCases) {
  let prompt = await llm.chat({
    messages: [{ role: 'user', content: `Write a prompt for: ${taskDescription}` }],
  });

  for (const testCase of testCases) {
    const output = await llm.chat({ messages: [{ role: 'user', content: `${prompt}\n\n${testCase.input}` }] });

    if (output !== testCase.expected) {
      prompt = await llm.chat({
        messages: [{
          role: 'user',
          content: `This prompt:\n"""${prompt}"""\n\nProduced: ${output}\nExpected: ${testCase.expected}\n\nRevise the prompt to fix this, without breaking other cases.`,
        }],
      });
    }
  }
  return prompt;
}
```
This is a lightweight, prompt-only version of the automated prompt optimization covered in [06-prompt-optimization](../06-prompt-optimization/README.md).

## Meta-prompting for agent planning

Have the model produce a *plan* before executing, then execute the plan — cheaper than full [ReAct](./04-react-prompting.md) when the task doesn't need to react to intermediate results:

```javascript
const planPrompt = `
Task: ${task}

Before doing anything, write a numbered plan of the steps you'll take.
Do not execute yet — just plan.
`;
// then, separately: "Execute step 1 of this plan: ${plan}"
```

## When meta-prompting is worth it

✅ Building a reusable prompt template you'll run thousands of times — a few extra meta-prompting calls up front pay for themselves.
✅ Debugging an inconsistent production prompt — critique-based meta-prompting surfaces ambiguity faster than manual staring.

❌ One-off prompts you'll run once — the meta step costs more than just iterating directly.

## 🔗 Related
- [06-prompt-optimization](../06-prompt-optimization/README.md) — systematic, testable version of this idea
- [04-react-prompting.md](./04-react-prompting.md) — when the plan needs to adapt mid-execution instead of being fixed upfront
