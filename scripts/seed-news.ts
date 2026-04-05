import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { newsArticles } from "../src/lib/db/schema";

const DATABASE_URL = process.env.DATABASE_URL!;
const sql = neon(DATABASE_URL);
const db = drizzle(sql);

const reviewerPool = [
  { id: "builder", name: "The Builder", role: "Developer Perspective", avatar: "builder-dev-2026" },
  { id: "skeptic", name: "The Skeptic", role: "Reality Check", avatar: "skeptic-critic-2026" },
  { id: "creator", name: "The Creator", role: "Content & Design", avatar: "creator-artist-2026" },
  { id: "futurist", name: "The Futurist", role: "Big Picture", avatar: "futurist-vision-2026" },
];

function pickReviewers(count: number) {
  const shuffled = [...reviewerPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const articles = [
  {
    slug: "openai-gpt5-reasoning",
    title: "GPT-5 launches with native reasoning and 1M context window",
    source: "OpenAI",
    sourceUrl: "https://openai.com",
    tag: "Launch",
    date: "2026-03-30",
    summary: "OpenAI releases GPT-5 with built-in chain-of-thought reasoning, a 1M token context window, and dramatically improved coding and math performance.",
    body: "GPT-5 represents OpenAI's biggest leap since GPT-4. The model features native reasoning capabilities that were previously only available through o1-style prompting, now built directly into the base model.\n\nThe 1M token context window means entire codebases, legal documents, and research papers can be processed in a single pass. Early benchmarks show 40% improvement on SWE-bench and near-perfect scores on graduate-level math.\n\nPricing is competitive at $5/M input tokens and $15/M output tokens — roughly 3x GPT-4 but with dramatically better performance. The API is available immediately with rate limits increasing over the coming weeks.",
    takes: [
      { reviewer: reviewerPool[0], take: "The 1M context window changes everything for code review and refactoring. You can finally feed entire repos without chunking." },
      { reviewer: reviewerPool[1], take: "Impressive benchmarks but real-world coding performance is what matters. Early testing shows it's good but not the revolution the benchmarks suggest." },
      { reviewer: reviewerPool[3], take: "Native reasoning in the base model is the real story. This collapses the o1/GPT distinction and simplifies the product line." },
    ],
  },
  {
    slug: "anthropic-claude-computer-use-ga",
    title: "Claude computer use exits beta — now available to all API users",
    source: "Anthropic",
    sourceUrl: "https://anthropic.com",
    tag: "Product",
    date: "2026-03-30",
    summary: "Anthropic's computer use capability is now generally available, allowing Claude to control desktop applications, navigate websites, and complete multi-step workflows autonomously.",
    body: "After six months in beta, Claude's computer use feature is now GA. The capability allows Claude to see your screen, move the mouse, click buttons, type text, and navigate between applications.\n\nKey improvements since beta include 3x faster screenshot processing, better error recovery, and support for multi-monitor setups. Enterprise customers can now deploy computer use agents in production environments with audit logging and access controls.\n\nUse cases in production include automated QA testing, data entry across legacy systems, and IT helpdesk automation where APIs don't exist.",
    takes: [
      { reviewer: reviewerPool[0], take: "Computer use for automated testing is a game-changer. No more writing Selenium scripts for every UI flow — just describe what to test." },
      { reviewer: reviewerPool[1], take: "The error recovery is much better but still fails on complex multi-step workflows. Best suited for repetitive tasks, not creative ones." },
      { reviewer: reviewerPool[3], take: "This is the beginning of AI agents that work with existing software instead of requiring new APIs. The implications for legacy system integration are massive." },
    ],
  },
  {
    slug: "google-gemini-3-flash-image",
    title: "Gemini 3.1 Flash can now generate AND understand images in one model",
    source: "Google",
    sourceUrl: "https://blog.google",
    tag: "Model",
    date: "2026-03-29",
    summary: "Google's Gemini 3.1 Flash Image Preview is the first production model that both generates and understands images natively — no separate image model needed.",
    body: "Google just simplified AI image generation. Instead of using separate models for understanding images (vision) and creating them (generation), Gemini 3.1 Flash does both in a single model.\n\nYou can have a conversation about an image, ask the model to modify it, generate new images based on the discussion, and iterate — all in one API call chain. This is fundamentally different from DALL-E or Midjourney where generation and understanding are separate pipelines.\n\nThe quality is competitive with dedicated image models while being significantly cheaper and faster. At $0.10/M input tokens, it's practical for production applications.",
    takes: [
      { reviewer: reviewerPool[2], take: "For content creators, this means one API for everything visual. Describe what you want, iterate on it, no context switching between tools." },
      { reviewer: reviewerPool[0], take: "The unified model approach simplifies the architecture significantly. No more orchestrating between vision and generation APIs." },
      { reviewer: reviewerPool[3], take: "Multimodal models that both consume and produce across modalities — this is the trajectory. Text, image, audio, video — all one model." },
    ],
  },
  {
    slug: "cursor-agent-mode",
    title: "Cursor launches Agent Mode — multi-file edits with terminal access",
    source: "Cursor",
    sourceUrl: "https://cursor.com",
    tag: "Product",
    date: "2026-03-29",
    summary: "Cursor's new Agent Mode can plan and execute multi-step coding tasks across files, run terminal commands, and iterate based on errors — all from a single prompt.",
    body: "Cursor's Agent Mode transforms the AI code editor from an assistant into an autonomous coding agent. Give it a task like 'add authentication to this app' and it will plan the changes, create files, modify existing code, install packages, and run tests.\n\nThe agent has full terminal access (with user approval), can read error output, and iterate until the task is complete. It maintains context across files and understands the project structure.\n\nEarly users report it handles routine tasks like adding CRUD endpoints, setting up testing, and implementing UI components with minimal intervention.",
    takes: [
      { reviewer: reviewerPool[0], take: "Agent Mode handles the 80% of coding that's boilerplate. The 20% that requires real thinking still needs a human. That's the right split." },
      { reviewer: reviewerPool[1], take: "Terminal access for an AI agent is powerful but risky. The approval step is critical — never let it run unsupervised on production systems." },
      { reviewer: reviewerPool[3], take: "We're watching the IDE evolve from a text editor to a project manager. The editor doesn't just help you write code — it plans and executes." },
    ],
  },
  {
    slug: "meta-llama-4-open-source",
    title: "Meta releases Llama 4 — open-source model matches GPT-4 on benchmarks",
    source: "Meta",
    sourceUrl: "https://ai.meta.com",
    tag: "Model",
    date: "2026-03-28",
    summary: "Meta's Llama 4 family achieves GPT-4-class performance across coding, reasoning, and multilingual tasks while remaining fully open-source with commercial licensing.",
    body: "Llama 4 is Meta's most capable open-source model, closing the gap with frontier closed models. The 405B parameter model matches GPT-4 on most benchmarks and exceeds it on multilingual tasks.\n\nThe family includes 8B, 70B, and 405B variants, plus a new Llama 4 Scout model optimized for on-device inference on smartphones. All models are available for commercial use under Meta's open license.\n\nFor the open-source AI community, this is validation that open models can compete at the frontier. Running Llama 4 405B requires significant infrastructure, but the smaller variants are practical for most applications.",
    takes: [
      { reviewer: reviewerPool[0], take: "Llama 4 70B is the sweet spot — runs on a single A100 and handles most production workloads. No API dependency, no per-token costs." },
      { reviewer: reviewerPool[3], take: "Meta is subsidizing open-source AI infrastructure for the entire industry. The strategic value of an open ecosystem outweighs the model training costs." },
      { reviewer: reviewerPool[1], take: "Benchmarks matching GPT-4 doesn't mean matching GPT-4 in practice. Real-world performance varies significantly by task. Test before committing." },
    ],
  },
  {
    slug: "apple-intelligence-developer-sdk",
    title: "Apple opens AI SDK for on-device model deployment",
    source: "Apple",
    sourceUrl: "https://developer.apple.com",
    tag: "Launch",
    date: "2026-03-28",
    summary: "Apple releases developer tools for deploying custom AI models on-device across iPhone, iPad, Mac, and Vision Pro with Core ML 6 and the new Apple Intelligence SDK.",
    body: "Apple's new developer SDK lets you deploy custom AI models that run entirely on-device using the Neural Engine. Core ML 6 supports transformer architectures natively, with automatic optimization for Apple Silicon.\n\nKey features include model compression tools that shrink models 4-8x with minimal quality loss, a new on-device inference engine optimized for M-series and A-series chips, and privacy-preserving fine-tuning that never sends user data off-device.\n\nThis enables AI features in apps that work offline, respond instantly, and keep all data private — a significant differentiator from cloud-dependent AI.",
    takes: [
      { reviewer: reviewerPool[0], take: "On-device inference with zero latency and zero API costs. For mobile apps, this changes the economics of AI features entirely." },
      { reviewer: reviewerPool[2], take: "Creative apps on iPad can now run AI locally — real-time style transfer, background removal, voice effects — without needing a server." },
      { reviewer: reviewerPool[1], take: "Apple's walled garden approach means you're locked into their optimization pipeline. Cross-platform deployment remains a challenge." },
    ],
  },
  {
    slug: "github-copilot-workspace-ga",
    title: "GitHub Copilot Workspace goes GA — plan, code, and ship from an issue",
    source: "GitHub",
    sourceUrl: "https://github.com",
    tag: "Product",
    date: "2026-03-27",
    summary: "GitHub's Copilot Workspace is now generally available, turning GitHub Issues into complete implementation plans with AI-generated code changes, tests, and pull requests.",
    body: "Copilot Workspace takes a GitHub Issue and produces a complete implementation plan: which files to change, what the changes should be, and generates the actual code. You review, iterate, and submit as a PR.\n\nThe GA release includes multi-repo support, custom coding standards enforcement, and integration with GitHub Actions for automated testing before PR submission.\n\nThis shifts the developer workflow from 'read issue → think → code → PR' to 'read issue → review AI plan → iterate → merge'. The human role becomes reviewer and architect rather than typist.",
    takes: [
      { reviewer: reviewerPool[0], take: "For well-scoped issues with clear acceptance criteria, this cuts implementation time by 60-70%. Poorly scoped issues still produce poor results." },
      { reviewer: reviewerPool[3], take: "GitHub is positioning itself as the AI-native development platform. Issues become prompts, PRs become AI outputs, and developers become reviewers." },
      { reviewer: reviewerPool[1], take: "The quality depends heavily on the issue description. 'Fix the bug' produces garbage. 'Fix null pointer on line 42 when user has no email' produces gold." },
    ],
  },
  {
    slug: "nvidia-nim-microservices",
    title: "NVIDIA NIM containers hit 100+ optimized AI models for enterprise",
    source: "NVIDIA",
    sourceUrl: "https://nvidia.com",
    tag: "Infrastructure",
    date: "2026-03-27",
    summary: "NVIDIA's NIM microservices now include 100+ pre-optimized AI models ready for enterprise deployment with one Docker command.",
    body: "NVIDIA NIM (NVIDIA Inference Microservices) now offers over 100 pre-optimized AI models packaged as Docker containers. Each container includes the model, runtime, and NVIDIA-specific optimizations — deploy with a single docker run command.\n\nThe catalog spans language models, vision models, speech-to-text, embeddings, and domain-specific models for healthcare, finance, and manufacturing.\n\nFor enterprises, this dramatically simplifies AI deployment. No model optimization expertise needed — NVIDIA handles TensorRT compilation, batching, and GPU memory management inside the container.",
    takes: [
      { reviewer: reviewerPool[0], take: "Docker run and you have an optimized inference endpoint. This is how AI deployment should work. No CUDA debugging, no TensorRT headaches." },
      { reviewer: reviewerPool[1], take: "Vendor lock-in to NVIDIA hardware is the tradeoff. These containers only run on NVIDIA GPUs. Fine if you're already committed, risky if you're not." },
      { reviewer: reviewerPool[3], take: "NVIDIA is building the 'app store' for enterprise AI models. Control the deployment platform, control the ecosystem." },
    ],
  },
  {
    slug: "stripe-ai-billing",
    title: "Stripe launches AI-native billing for usage-based AI products",
    source: "Stripe",
    sourceUrl: "https://stripe.com",
    tag: "Product",
    date: "2026-03-26",
    summary: "Stripe introduces billing infrastructure specifically designed for AI products — metering tokens, tracking costs per model, and handling usage-based pricing at scale.",
    body: "Stripe's new AI billing suite addresses the unique challenges of pricing AI products. Features include real-time token metering, multi-model cost attribution, margin tracking per API call, and flexible pricing models.\n\nYou can bill per token, per request, per feature, or any combination. The system handles the complexity of different model costs (GPT-5 vs Claude vs Llama) and passes through or marks up costs automatically.\n\nFor AI startups, this solves the 'how do I price this' problem with battle-tested infrastructure instead of custom metering code.",
    takes: [
      { reviewer: reviewerPool[0], take: "Finally. Every AI startup builds custom metering and billing. Stripe standardizing this saves weeks of engineering per company." },
      { reviewer: reviewerPool[1], take: "The real value is margin tracking. Most AI startups don't know their unit economics until it's too late. This makes costs visible from day one." },
      { reviewer: reviewerPool[3], take: "Stripe is becoming the financial OS for AI companies. Payments, billing, revenue recognition, tax — all in one platform optimized for usage-based models." },
    ],
  },
  {
    slug: "vercel-ai-gateway-image-gen",
    title: "Vercel AI Gateway adds native image generation with Gemini and Flux",
    source: "Vercel",
    sourceUrl: "https://vercel.com",
    tag: "Product",
    date: "2026-03-25",
    summary: "Vercel's AI Gateway now supports image generation natively, routing to Google Gemini 3.1 Flash Image Preview, Flux 2, and Imagen 4.0 through a unified API.",
    body: "The Vercel AI Gateway, which already unified text generation across 100+ models, now handles image generation. Use the same gateway infrastructure — OIDC auth, cost tracking, failover — for generating images.\n\nThe recommended approach uses Gemini 3.1 Flash Image Preview as a multimodal LLM: pass text to generateText() and get images back in result.files. This is different from traditional image-only models and enables conversational image editing.\n\nFor dedicated image models, experimental_generateImage supports Imagen 4.0 and Flux 2. The gateway handles provider failover automatically — if one model is down, requests route to alternatives.",
    takes: [
      { reviewer: reviewerPool[0], take: "One API for text and images, same auth, same billing. Simplifies the stack significantly for apps that need both." },
      { reviewer: reviewerPool[2], take: "The conversational image editing through Gemini is the killer feature. Iterate on images with natural language instead of re-prompting from scratch." },
      { reviewer: reviewerPool[3], take: "Vercel is making AI infrastructure invisible. Developers don't manage models — they call functions. The gateway abstracts everything." },
    ],
  },
];

async function seed() {
  console.log(`Seeding ${articles.length} news articles...`);

  for (const article of articles) {
    try {
      await db.insert(newsArticles).values({
        slug: article.slug,
        title: article.title,
        source: article.source,
        sourceUrl: article.sourceUrl,
        tag: article.tag,
        date: article.date,
        summary: article.summary,
        body: article.body,
        takes: article.takes.map((t) => ({
          reviewerId: t.reviewer.id,
          reviewerName: t.reviewer.name,
          reviewerRole: t.reviewer.role,
          reviewerAvatar: t.reviewer.avatar,
          take: t.take,
        })),
      }).onConflictDoNothing();
      console.log(`  ✓ ${article.title.slice(0, 70)}`);
    } catch (err: any) {
      console.log(`  ✗ ${article.title.slice(0, 40)}: ${err.message?.slice(0, 80)}`);
    }
  }

  console.log(`\nDone!`);
}

seed().catch(console.error);
