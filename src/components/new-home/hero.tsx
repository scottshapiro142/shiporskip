import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="bg-white border-b border-nh-border">
      <div className="max-w-[800px] mx-auto px-6 py-20 lg:py-24">
        {/* Headline */}
        <h1 className="text-5xl lg:text-6xl font-bold text-nh-heading leading-tight tracking-tight mb-6">
          Discover the Best AI Tools
        </h1>

        {/* Subheadline */}
        <p className="text-lg lg:text-xl text-nh-body leading-relaxed mb-10">
          Our expert panel reviews the latest AI tools and apps so you don't have to.
          Get honest verdicts on what ships and what skips.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/tools"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-coral text-white font-semibold rounded-lg hover:bg-coral/90 transition-colors"
          >
            Browse Tools
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="/submit"
            className="inline-flex items-center justify-center px-6 py-3 text-coral font-semibold hover:bg-coral-light rounded-lg transition-colors"
          >
            Submit a Tool
          </Link>
        </div>

        {/* Decorative coral accent */}
        <div className="mt-12 w-20 h-1 bg-coral rounded-full" />
      </div>
    </section>
  );
}
