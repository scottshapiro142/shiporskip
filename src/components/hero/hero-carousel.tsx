"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlide {
  type: "tool" | "award";
  slug: string;
}

interface HeroCarouselProps<T extends HeroSlide> {
  slides: T[];
  children: (slide: T, index: number) => React.ReactNode;
  autoAdvance?: boolean;
  autoAdvanceInterval?: number;
  onNavigate?: (fromIndex: number, toIndex: number) => void;
}

export function HeroCarousel<T extends HeroSlide>({
  slides,
  children,
  autoAdvance = true,
  autoAdvanceInterval = 5000,
  onNavigate,
}: HeroCarouselProps<T>) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    if (index !== activeIndex && onNavigate) {
      onNavigate(activeIndex, index);
    }
    setActiveIndex(index);
  }, [activeIndex, onNavigate]);

  const next = useCallback(() => {
    setActiveIndex((i) => {
      const newIndex = (i + 1) % slides.length;
      if (onNavigate) {
        onNavigate(i, newIndex);
      }
      return newIndex;
    });
  }, [slides.length, onNavigate]);

  const prev = useCallback(() => {
    setActiveIndex((i) => {
      const newIndex = (i - 1 + slides.length) % slides.length;
      if (onNavigate) {
        onNavigate(i, newIndex);
      }
      return newIndex;
    });
  }, [slides.length, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prev, next]);

  // Auto-advance
  useEffect(() => {
    if (!autoAdvance || isPaused || slides.length <= 1) return;
    const timer = setInterval(next, autoAdvanceInterval);
    return () => clearInterval(timer);
  }, [isPaused, slides.length, next, autoAdvance, autoAdvanceInterval]);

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
            key={slide.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            {children(slide, activeIndex)}
          </motion.div>
        </AnimatePresence>

        {/* Pager */}
        <div className="flex items-center gap-2 mt-6">
          <button
            onClick={prev}
            className="p-3 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
            aria-label="Previous slide"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <div className="flex items-center gap-1">
            {slides.map((s, i) => (
              <button
                key={s.slug}
                onClick={() => goTo(i)}
                className={`h-3 w-3 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ${
                  i === activeIndex ? "bg-foreground scale-125" : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
                }`}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="p-3 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
            aria-label="Next slide"
          >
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
