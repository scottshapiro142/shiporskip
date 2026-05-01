import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { reviewers, getReviewerAvatar } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "How It Works — Ship or Skip",
  description: "Learn how Ship or Skip reviews AI tools with a panel of seven critics and community voting.",
};

export default function HowItWorks() {
  return (
    <div className="max-w-3xl mx-auto space-y-12 py-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          How Ship or Skip Works
        </h1>
        <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-xl">
          Every day, our panel of seven critics independently reviews an AI tool and delivers a verdict: Ship or Skip. Then the community weighs in.
        </p>
      </div>

      {/* The Process */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">The Review Process</h2>
        <div className="space-y-4">
          {[
            { step: "1", title: "A tool is submitted", desc: "Anyone can suggest an AI tool for review. The most requested tools get reviewed first." },
            { step: "2", title: "Seven critics review independently", desc: "Each reviewer evaluates the tool from their unique perspective — builder, skeptic, futurist, creator, founder, PM, and designer. They don\u2019t see each other\u2019s reviews until all are submitted." },
            { step: "3", title: "The verdict is revealed", desc: "Majority rules: if 4 or more critics say Ship, it\u2019s a Ship. Otherwise, it\u2019s a Skip. Split verdicts are flagged as contested." },
            { step: "4", title: "The community weighs in", desc: "Signed-up users vote Ship or Skip, leave comments, and challenge specific reviewer takes. When the community strongly disagrees, panelists revisit their verdict." },
          ].map((item) => (
            <div key={item.step} className="flex gap-4 items-start">
              <div className="size-8 rounded-lg bg-[#eeeefe] text-[#6c5ce7] font-bold text-sm flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{item.title}</p>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The Panel */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-4">The Panel</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reviewers.map((r) => (
            <div key={r.id} className="flex gap-4 items-start rounded-xl border border-gray-200 bg-white p-4">
              <img
                src={getReviewerAvatar(r.avatar, 64)}
                alt={r.name}
                className="size-12 rounded-full bg-gray-100 shrink-0"
              />
              <div>
                <p className="font-semibold text-gray-900">{r.name}</p>
                <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">{r.style}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl bg-[#fafaff] border border-gray-200 p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900">Ready to have your say?</h2>
        <p className="mt-2 text-sm text-gray-500">Sign up to vote, comment, and challenge the panel.</p>
        <Link
          href="/sign-up"
          className="inline-flex items-center gap-2 mt-4 bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white font-bold px-6 py-3 rounded-xl transition-colors"
        >
          Create Account <ArrowRight className="size-4" />
        </Link>
      </section>
    </div>
  );
}
