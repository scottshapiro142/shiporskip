import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { tools } from "../src/lib/db/schema";
import { eq } from "drizzle-orm";

const DATABASE_URL = process.env.DATABASE_URL!;
const sql = neon(DATABASE_URL);
const db = drizzle(sql);

// AI-native: core product IS AI
const aiNative = new Set([
  "cursor", "bolt-new", "elevenlabs", "v0", "midjourney", "claude-code",
  "suno", "perplexity", "runway", "replit", "github-copilot", "devin",
  "chatgpt", "claude", "lovable", "windsurf", "together-ai", "groq",
  "anthropic-console", "openai-platform", "stability-ai", "pika",
  "kling-ai", "ideogram", "luma-ai", "codeium", "tabnine", "sourcegraph",
  "pieces", "heygen", "synthesia", "jasper", "copy-ai", "writesonic",
  "cohere", "anyscale", "modal", "ollama", "lm-studio", "jan",
  "open-webui", "langchain", "llamaindex", "cline", "aider", "continue",
  "cody-by-sourcegraph", "amazon-q-developer", "gemini-code-assist",
  "phind", "you-com", "exa", "tavily", "scispace", "consensus",
  "vercel-ai-sdk", "opus-clip", "grammarly", "wordtune",
  "otter-ai", "krisp", "descript", "granola", "pinecone", "weaviate",
  "langfuse", "helicone", "beautiful-ai", "tome", "mem", "gamma",
]);

// AI-integrated: has significant AI features but core product isn't AI
const aiIntegrated = new Set([
  "notion-ai", "canva", "figma", "zapier", "make", "n8n",
  "raycast", "superhuman", "loom", "vercel", "supabase",
  "framer", "webflow", "retool", "linear", "stripe",
  "sentry", "datadog", "postman", "weights-and-biases",
  "arc-browser", "obsidian", "bubble", "neon", "upstash",
  "resend", "clerk", "posthog", "amplitude", "mixpanel",
  "axiom", "mintlify",
]);

// Everything else: pure tool, no AI angle
// (bun, deno, biome, tailwind-css, shadcn-ui, hoppscotch, insomnia, excalidraw, turborepo)

async function classify() {
  const allTools = await db.select({ id: tools.id, slug: tools.slug }).from(tools);
  console.log(`Classifying ${allTools.length} tools...\n`);

  let native = 0, integrated = 0, plain = 0;

  for (const tool of allTools) {
    let aiType: string;
    if (aiNative.has(tool.slug)) {
      aiType = "ai-native";
      native++;
    } else if (aiIntegrated.has(tool.slug)) {
      aiType = "ai-integrated";
      integrated++;
    } else {
      aiType = "tool";
      plain++;
    }
    await db.update(tools).set({ aiType }).where(eq(tools.id, tool.id));
  }

  console.log(`Done!`);
  console.log(`  AI-native:     ${native}`);
  console.log(`  AI-integrated: ${integrated}`);
  console.log(`  Tool:          ${plain}`);
}

classify().catch(console.error);
