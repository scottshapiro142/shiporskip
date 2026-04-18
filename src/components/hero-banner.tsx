"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Rocket, XCircle, ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import { ToolIcon } from "@/components/tool-icon";

interface HeroTool {
  type: "tool";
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

interface HeroAward {
  type: "award";
  slug: string;
  name: string;
  tagline: string;
  url: string;
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: Array<{ reviewerName: string; quote: string }> | null;
}

export type HeroSlide = HeroTool | HeroAward;

export function HeroBanner({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number) => setActiveIndex(index), []);
  const next = useCallback(() => setActiveIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(() => setActiveIndex((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length, next]);

  if (slides.length === 0) return null;
  const slide = slides[activeIndex];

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
            key={slide.type === "tool" ? slide.slug : `award-${slide.slug}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            {slide.type === "tool" ? (
              // Tool slide
              <div className="flex items-start gap-5">
                <div className="size-20 md:size-24 rounded-2xl bg-muted shrink-0 mt-1 flex items-center justify-center overflow-hidden">
                  <ToolIcon
                    url={slide.url}
                    name={slide.name}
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
                      {slide.category}
                    </span>
                  </div>

                  <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-3">
                    <span className="text-foreground">{slide.name}.</span>{" "}
                    <span className="text-muted-foreground">{slide.tagline}</span>
                  </h2>

                  {slide.topQuote && (
                    <p className="text-sm text-muted-foreground/70 italic leading-relaxed mb-4 line-clamp-2 max-w-xl">
                      &ldquo;{slide.topQuote}&rdquo;
                      {slide.topReviewer && (
                        <span className="not-italic text-muted-foreground/40"> — {slide.topReviewer}</span>
                      )}
                    </p>
                  )}

                  <div className="flex items-center gap-4">
                    <Link
                      href={`/tool/${slide.slug}`}
                      className="group inline-flex items-center gap-1.5 rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90 transition-colors"
                    >
                      Read review
                      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <Rocket className="size-3.5 text-ship" />
                      <span className="text-ship font-bold">{slide.shipCount}</span>
                      <span className="text-muted-foreground/30">/</span>
                      <XCircle className="size-3.5 text-skip" />
                      <span className="text-skip font-bold">{slide.totalReviews - slide.shipCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Award slide
              <div className="flex items-start gap-5">
                <div className="size-20 md:size-24 rounded-2xl bg-amber-500/10 border border-amber-500/30 shrink-0 mt-1 flex items-center justify-center">
                  <Trophy className="size-10 md:size-12 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-3">
                    <Trophy className="size-4 text-amber-500" />
                    <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-bold">
                      Shippy Award Winner
                    </span>
                    <span className="text-[10px] text-muted-foreground">·</span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Week of {slide.weekStart}
                    </span>
                  </div>

                  <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-[1.1] mb-3">
                    <span className="text-foreground">{slide.name}</span>
                    {slide.displayTitle && (
                      <span className="text-amber-500 block text-lg md:text-xl mt-1">
                        &ldquo;{slide.displayTitle}&rdquo;
                      </span>
                    )}
                  </h2>

                  <p className="text-base text-muted-foreground leading-relaxed mb-4 line-clamp-2 max-w-xl">
                    {slide.tagline}
                  </p>

                  {slide.panelistQuotes && slide.panelistQuotes.length > 0 && (
                    <div className="mb-4 space-y-1">
                      {slide.panelistQuotes.slice(0, 2).map((quote, idx) => (
                        <p key={idx} className="text-sm text-muted-foreground/80">
                          <span className="font-medium text-foreground">{quote.reviewerName}:</span> {quote.quote}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <Link
                      href={`/tool/${slide.slug}`}
                      className="group inline-flex items-center gap-1.5 rounded-md bg-amber-500 text-background px-4 py-2 text-sm font-medium hover:bg-amber-500/90 transition-colors"
                    >
                      View winner
                      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Pager */}
        <div className="flex items-center gap-2 mt-6">
          <button onClick={prev} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="size-3.5" />
          </button>
          <div className="flex items-center gap-1">
            {slides.map((s, i) => (
              <button
                key={s.type === "tool" ? s.slug : `award-${s.slug}`}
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
            {activeIndex + 1}/{slides.length}
          </span>
        </div>
      </div>
    </section>
  );
}
