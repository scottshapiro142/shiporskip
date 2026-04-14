import { NextResponse } from "next/server";
import { getTools } from "@/lib/db/queries";

const PANELISTS = [
  {
    id: "builder",
    name: "The Builder",
    role: "Developer Perspective",
    perspective: "I look at tools through the lens of 'Can I actually ship with this?' — API quality, DX, documentation, integration ease.",
  },
  {
    id: "skeptic",
    name: "The Skeptic",
    role: "Reality Check",
    perspective: "I cut through the hype. Does this tool actually work? Is it vaporware? What are the real limitations?",
  },
  {
    id: "creator",
    name: "The Creator",
    role: "Content & Design",
    perspective: "I evaluate UX, polish, design quality, and whether this tool helps me create better content faster.",
  },
  {
    id: "futurist",
    name: "The Futurist",
    role: "Big Picture",
    perspective: "I look at where this fits in the AI landscape. Is it pushing boundaries? What category does it define?",
  },
];

export async function POST(request: Request) {
  try {
    const { weekStart } = await request.json();

    console.log("=== Award Suggestions API Called ===");
    console.log("Week start:", weekStart);
    console.log("API Key exists:", !!process.env.OPENROUTER_API_KEY);
    console.log("API Key length:", process.env.OPENROUTER_API_KEY?.length);

    // Get tools released within the last 14 days
    const today = new Date();
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(today.getDate() - 14);
    const cutoffDate = twoWeeksAgo.toISOString().split("T")[0];

    const tools = await getTools();
    const shipTools = tools.filter((t) => {
      const shipCount = t.reviews.filter((r) => r.verdict === "ship").length;
      const hasShipConsensus = shipCount > t.reviews.length / 2;
      const isRecent = t.date >= cutoffDate;
      return hasShipConsensus && isRecent;
    });

    if (shipTools.length === 0) {
      return NextResponse.json(
        { error: `No Ship tools found from the last 14 days (since ${cutoffDate})` },
        { status: 404 }
      );
    }

    // Create a detailed summary for AI evaluation
    const toolsSummary = shipTools.slice(0, 20).map((t) => {
      // Collect actual review content for context
      const shipReviews = t.reviews.filter((r) => r.verdict === "ship");
      const reviewInsights = shipReviews.map((r) => ({
        reviewer: r.reviewer,
        verdict: r.verdict,
        reasoning: r.reasoning || "",
      }));

      return {
        slug: t.slug,
        name: t.name,
        tagline: t.tagline,
        category: t.category,
        summary: t.summary,
        url: t.url,
        pricing: t.pricing,
        reviewInsights,
        shipCount: shipReviews.length,
        totalReviews: t.reviews.length,
      };
    });

    const toolSlugs = toolsSummary.map(t => t.slug).join(", ");

    const prompt = `You are evaluating AI tools for the "Shippy Award" — a weekly honor given to the best and brightest tool.

Here are the candidates (tools that received a "Ship" consensus from our panel):
${JSON.stringify(toolsSummary, null, 2)}

Each tool includes:
- summary: what the tool does
- pricing: pricing model
- reviewInsights: actual feedback from reviewers who voted "ship" with their specific reasoning

The 4 panelists will discuss and reach CONSENSUS on ONE tool that deserves this week's Shippy Award.

Panelist personas:
${PANELISTS.map((p) => `- ${p.name} (${p.role}): ${p.perspective}`).join("\n")}

CRITICAL: Base reasoning on ACTUAL FACTS about the tools:
- What the tool actually does (from summary)
- Real feedback from reviewers (from reviewInsights)
- Specific capabilities mentioned
- Pricing and positioning
- Technical details

Each panelist must weigh in from their UNIQUE perspective using specific facts:
- The Builder: API quality, DX, documentation, shipping code, technical capabilities
- The Skeptic: Real-world performance, vaporware checks, actual limitations, pricing reality
- The Creator: UX quality, design polish, content workflow, visual output
- The Futurist: Innovation level, category definition, competitive landscape

Have them discuss using SPECIFIC DETAILS about the tools, then agree on ONE winner.

IMPORTANT - Return ONLY valid JSON. No markdown, no code blocks, no explanations. Just raw JSON:
{
  "winnerSlug": "pick_one_from_this_list_${toolSlugs}",
  "quotes": [
    {
      "panelistId": "builder",
      "panelistName": "The Builder",
      "quote": "The REST API is well-documented and the TypeScript SDK lets me ship in minutes, not hours."
    }
  ]
}

Rules:
- There must be ONE winning tool that ALL panelists agree on
- winnerSlug must EXACTLY match one of: ${toolSlugs}
- Each quote MUST reference specific features, capabilities, or reviewer feedback
- Quotes should sound DISTINCT and grounded in actual tool details
- Return ONLY the JSON object, nothing else`;

    const requestBody = {
      model: "anthropic/claude-3-haiku",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    };

    console.log("OpenRouter request:", JSON.stringify(requestBody, null, 2));

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY || ""}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "Ship or Skip",
        "content-type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();
    console.log("OpenRouter response status:", response.status);
    console.log("OpenRouter response:", responseText);

    if (!response.ok) {
      return NextResponse.json(
        { error: `OpenRouter error (${response.status}): ${responseText}` },
        { status: 500 }
      );
    }

    const data = JSON.parse(responseText);
    console.log("Full AI response:", JSON.stringify(data, null, 2));

    const content = data.choices?.[0]?.message?.content || "";
    console.log("Parsed content:", content);
    console.log("Content length:", content.length);

    if (!content || content.trim().length === 0) {
      console.error("AI returned empty content");
      return NextResponse.json({ error: "AI returned empty response - try a different model" }, { status: 500 });
    }

    // Remove response_format if not supported
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();

    // Try to extract JSON from the response
    let jsonStr = cleanedContent;

    // If still wrapped in markdown, try to extract
    if (jsonStr.startsWith('```')) {
      const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (match) {
        jsonStr = match[1];
      }
    }

    // If not starting with {, try to find the JSON object
    if (!jsonStr.trim().startsWith('{')) {
      const match = jsonStr.match(/\{[\s\S]*\}/);
      if (match) {
        jsonStr = match[0];
      } else {
        console.error("No JSON object found in response");
        console.error("Cleaned content:", cleanedContent);
        return NextResponse.json({
          error: "Failed to parse AI response - no JSON found",
          debug: { content: cleanedContent.substring(0, 500) }
        }, { status: 500 });
      }
    }

    console.log("Extracted JSON (first 500 chars):", jsonStr.substring(0, 500));

    // Clean common JSON issues from AI models
    jsonStr = jsonStr
      .replace(/,\s*}/g, '}')  // Remove trailing commas before }
      .replace(/,\s*]/g, ']')  // Remove trailing commas before ]
      .replace(/\n/g, ' ')     // Fix newlines
      .trim();

    console.log("Cleaned JSON (first 500 chars):", jsonStr.substring(0, 500));

    let result;
    try {
      result = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("JSON that failed to parse (first 1000 chars):", jsonStr.substring(0, 1000));
      return NextResponse.json({
        error: `Invalid JSON from AI: ${(parseError as Error).message}`,
        debug: {
          jsonStr: jsonStr.substring(0, 1000),
          rawContent: content.substring(0, 500)
        }
      }, { status: 500 });
    }

    const winnerSlug = result.winnerSlug;
    const winnerTool = shipTools.find((t) => t.slug === winnerSlug);

    if (!winnerTool) {
      return NextResponse.json({
        error: `AI selected invalid tool slug: ${winnerSlug}`,
        debug: { result }
      }, { status: 500 });
    }

    return NextResponse.json({
      winner: {
        slug: winnerTool.slug,
        name: winnerTool.name,
        tagline: winnerTool.tagline,
        category: winnerTool.category,
        quotes: result.quotes || [],
      },
      weekStart,
    });
  } catch (error) {
    console.error("=== UNHANDLED ERROR ===");
    console.error(error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
