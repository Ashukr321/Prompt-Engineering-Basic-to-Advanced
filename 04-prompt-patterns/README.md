# 🎯 Prompt Patterns — Reusable Templates

> Copy-paste patterns for the tasks that show up constantly in real applications. Each combines techniques from [02-core-techniques](../02-core-techniques/) and [01-fundamentals](../01-fundamentals/README.md) into a ready-to-use shape.

---

## 1. Structured Data Extraction

```javascript
const extractionPrompt = (text, schema) => `
Extract the following information from the text below.
Return ONLY valid JSON matching this schema: ${JSON.stringify(schema)}
If a field is not found, use null.

Text:
${text}
`;

const schema = { name: "string", email: "string", phone: "string or null", company: "string or null" };

await llm.chat({
  response_format: { type: "json_object" },
  messages: [{ role: "user", content: extractionPrompt(emailText, schema) }],
});
```

## 2. Classification

```javascript
const classifyPrompt = (text, categories) => `
Classify the following text into exactly ONE of these categories:
${categories.join(", ")}

Rules:
- Return ONLY the category name, nothing else
- If uncertain, pick the closest match
- Case-sensitive: match exact category names

Text: "${text}"
`;

const intent = await classify(userMessage, ["billing", "technical-support", "feature-request", "other"]);
// → "technical-support"
```

## 3. Code Review

```javascript
const codeReviewPrompt = (code, language) => `
You are a senior ${language} developer conducting a code review.

Review for:
1. Bugs: logical errors or potential runtime issues
2. Security: SQL injection, XSS, exposed secrets
3. Performance: unnecessary loops, memory leaks, inefficient algorithms
4. Readability: naming, complexity, documentation
5. Best practices: language-specific conventions

For each issue: severity (🔴 Critical | 🟡 Warning | 🔵 Suggestion),
description, and a suggested fix with a code snippet.

Code:
\`\`\`${language}
${code}
\`\`\`
`;
```

## 4. Summarization

```javascript
const summarizePrompt = (text, { maxWords = 150, audience = "general", style = "paragraph" }) => `
Summarize the following text.

- Maximum ${maxWords} words
- Audience: ${audience}
- Style: ${style} (paragraph | bullets | tldr)
- Focus on key points, not background
- Active voice

Text:
${text}
`;
```

## 5. Translation with Context

```javascript
const translatePrompt = (text, targetLanguage, context = "") => `
Translate the following text to ${targetLanguage}.
${context ? `Context: ${context}` : ""}

Rules:
- Preserve formatting (markdown, line breaks)
- Maintain the original tone (formal/informal)
- Keep technical terms in original language unless there's a standard translation
- If a phrase has no direct translation, use the closest equivalent + [translator note]

Text:
${text}
`;
```

## 6. Content Generation with Brand Voice

```javascript
const generateContent = (topic, brandVoice, format) => `
You are a content writer for ${brandVoice.company}.

Brand voice:
- Tone: ${brandVoice.tone}
- Audience: ${brandVoice.audience}
- Style: ${brandVoice.style}
- Avoid: ${brandVoice.avoid.join(", ")}

Write a ${format} about: ${topic}

- Start with a hook (not a compliment or "in today's world...")
- Include actionable insights
- End with a clear CTA
- Short paragraphs, subheadings
`;
```

## 7. Error Explanation

```javascript
const explainErrorPrompt = (errorMessage, code, language) => `
A developer encountered this error:

Error: ${errorMessage}

Code:
\`\`\`${language}
${code}
\`\`\`

1. Explain what caused this in simple terms (1-2 sentences)
2. Show the exact fix with corrected code
3. Explain why the fix works
4. List 2-3 ways to prevent this in the future
`;
```

## 8. Chat With Memory

```javascript
function buildMessages(systemPrompt, history, newMessage) {
  return [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: newMessage },
  ];
}

const systemPrompt = `
You are a helpful assistant for ${companyName}.
You have access to the user's account info: ${userContext}.
Be concise, friendly, and always guide the user toward resolution.
If you can't help, say so and offer to connect them to a human agent.
`;
```

## 9. Data Validation

```javascript
const validateDataPrompt = (data, rules) => `
Validate the following data against these business rules:
${rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Data:
${JSON.stringify(data, null, 2)}

Return JSON:
{
  "isValid": boolean,
  "errors": [{ "field": string, "message": string }],
  "warnings": [{ "field": string, "message": string }]
}
`;
```

## 10. Meeting Notes → Action Items

```javascript
const extractActionItemsPrompt = (meetingNotes) => `
Extract action items from these meeting notes.

Return a JSON array:
[{
  "task": "clear description of what needs to be done",
  "assignee": "person responsible, or 'Unassigned'",
  "dueDate": "mentioned date, or 'Not specified'",
  "priority": "high|medium|low",
  "context": "brief context from the meeting"
}]

Meeting Notes:
${meetingNotes}
`;
```

## 11. Answer-From-Context-Only (RAG-safe)

```javascript
const groundedAnswerPrompt = (context, question) => `
Answer using ONLY the provided context.
If the answer is not in the context, respond exactly:
"I don't have enough information to answer this."
Never use outside knowledge, even if you're confident it's correct.

Context:
${context}

Question: ${question}
`;
```

## 🔗 Related
- [../02-core-techniques/](../02-core-techniques/) — the techniques these patterns are built from
- [../03-advanced-techniques/06-retrieval-augmented-prompting.md](../03-advanced-techniques/06-retrieval-augmented-prompting.md) — full RAG pattern
- [../06-prompt-optimization/README.md](../06-prompt-optimization/README.md) — turning a pattern into a versioned, tested prompt
