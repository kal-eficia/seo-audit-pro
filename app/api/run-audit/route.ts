import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // store this in .env.local
});

export async function POST(req: Request) {
  const { url, goal, keyword } = await req.json();

  // Build the full SEO-audit prompt for GPT
  const prompt = `
You are a Senior Technical SEO Specialist with 12+ years of experience.

Conduct a detailed but concise SEO audit for: ${url}
Goal: ${goal || "general performance improvement"}
Target keyword: ${keyword || "not specified"}.

Return the report in **three clear sections**, using this exact structure:
---
### 🚨 Critical Issues — Fix Immediately (High Impact)
For each issue:
- **What's wrong & why it matters:** [Explain clearly]
- **Step-by-step fix instructions:** [Numbered list]
- **Expected improvement:** [1–2 lines]
- **Validation method:** [How to confirm fix works]

### ⚠️ Important Optimisations — Fix Soon (Medium Impact)
[Follow same substructure]

### 💡 Recommended Enhancements — Nice to Have
[Follow same substructure]
---
Focus on:
- Site speed, Core Web Vitals, meta tags, canonicalisation, mobile friendliness, HTTPS, schema, internal linking, duplicate content, and crawlability.
- Keep tone clear and actionable — avoid vague statements.
- Assume the user doesn’t have advanced technical knowledge.
`;


  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  });

  const output = completion.choices[0].message?.content || "No response";

  return new Response(JSON.stringify({ report: output }), {
    headers: { "Content-Type": "application/json" },
  });
}

