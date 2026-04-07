"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Rocket, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { ToolIcon } from "@/components/tool-icon";

interface HeroTool {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  url: string;
  category: string;
  pricing: string;
  verdict: "ship" | "skip";
  shipCount: number;
  totalReviews: number;
  iconUrl: string;
  topQuote: string | null;
  topReviewer: string | null;
}

export function HeroBanner({ tools }: { tools: HeroTool[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number) => setActiveIndex(index), []);
  const next = useCallback(() => setActiveIndex((i) => (i + 1) % tools.length), [tools.length]);
  const prev = useCallback(() => setActiveIndex((i) => (i - 1 + tools.length) % tools.length), [tools.length]);

  useEffect(() => {
    if (isPaused || tools.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [isPaused, tools.length, next]);

  if (tools.length === 0) return null;
  const tool = tools[activeIndex];

  return (
    <section
      className="-mx-6 mt-4"
      style={{ marginLeft: "calc(-50vw + 50%)", marginRight: "calc(-50vw + 50%)", width: "100vw" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-6xl px-6 py-6 md:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={tool.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-start gap-5">
              <div className="size-20 md:size-24 rounded-2xl bg-muted shrink-0 mt-1 flex items-center justify-center overflow-hidden">
                <ToolIcon
                  url={tool.url}
                  name={tool.name}
                  size={128}
                  className="size-14 md:size-16 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                    Featured Review
                  </span>
                  <span className="text-[10px] text-muted-foreground">·</span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {tool.category}
                  </span>
                </div>

                <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-3">
                  <span className="text-foreground">{tool.name}.</span>{" "}
                  <span className="text-muted-foreground">{tool.tagline}</span>
                </h2>

                {tool.topQuote && (
                  <p className="text-sm text-muted-foreground/70 italic leading-relaxed mb-4 line-clamp-2 max-w-xl">
                    &ldquo;{tool.topQuote}&rdquo;
                    {tool.topReviewer && (
                      <span className="not-italic text-muted-foreground/40"> — {tool.topReviewer}</span>
                    )}
                  </p>
                )}

                <div className="flex items-center gap-4">
                  <Link
                    href={`/tool/${tool.slug}`}
                    className="group inline-flex items-center gap-1.5 rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90 transition-colors"
                  >
                    Read review
                    <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <Rocket className="size-3.5 text-ship" />
                    <span className="text-ship font-bold">{tool.shipCount}</span>
                    <span className="text-muted-foreground/30">/</span>
                    <XCircle className="size-3.5 text-skip" />
                    <span className="text-skip font-bold">{tool.totalReviews - tool.shipCount}</span>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        </AnimatePresence>

        {/* Pager */}
        <div className="flex items-center gap-2 mt-6">
          <button onClick={prev} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="size-3.5" />
          </button>
          <div className="flex items-center gap-1">
            {tools.map((t, i) => (
              <button
                key={t.slug}
                onClick={() => goTo(i)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === activeIndex ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/20 hover:bg-muted-foreground/40"
                }`}
              />
            ))}
          </div>
          <button onClick={next} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronRight className="size-3.5" />
          </button>
          <span className="text-[10px] text-muted-foreground font-mono ml-1">
            {activeIndex + 1}/{tools.length}
          </span>
        </div>
      </div>
    </section>
  );
}
