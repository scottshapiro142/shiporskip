import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { getTools } from "@/lib/db/queries";

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    // Fetch all tools from database for context
    const tools = await getTools();

    // Create a condensed context with tool names, descriptions, and categories
    const toolContext = tools
      .slice(0, 50) // Limit to 50 most recent tools to avoid token limits
      .map(
        (t) => `
- ${t.name} (${t.category}): ${t.tagline}
  URL: ${t.url}
  Pricing: ${t.pricing}
  Ship/Skip: ${t.reviews.filter((r) => r.verdict === "ship").length} ship / ${t.reviews.filter((r) => r.verdict === "skip").length} skip
  Summary: ${t.summary}
`
      )
      .join("\n");

    const { text } = await generateText({
      model: "anthropic/claude-sonnet-4.6",
      system: `You are a helpful AI assistant for Ship or Skip, a platform that reviews AI tools. Users ask you questions like "Which tool is best for X?" or "Compare Y vs Z" or "What's good for [use case]?".

Your role:
- Recommend tools from the database that match the user's needs
- Explain pros and cons of each recommendation
- Mention pricing when relevant
- Cite the Ship/Skip verdict from our reviewer panel
- Be concise but helpful
- If no tools match well, say so honestly

Guidelines:
- Recommend 2-4 tools maximum per request
- Focus on tools that actually fit the use case
- Mention both strengths and weaknesses
- Include Ship/Skip panel consensus when available
- Keep responses under 300 words unless user asks for detail

You have access to a database of AI tools with categories, descriptions, pricing, and panel reviews. Use this information to provide helpful, accurate recommendations.`,
      prompt: `User question: ${question}

Available tools:
${toolContext}

Provide a helpful recommendation based on the user's question. Cite specific tools and their panel verdicts when relevant.`,
    });

    return NextResponse.json({ answer: text });
  } catch (error) {
    console.error("AI recommendation error:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendation" },
      { status: 500 }
    );
  }
}
