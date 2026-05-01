import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getVerdictStats, getMostContested, reviewers, getReviewerAvatar, getLatestTools } from "@/lib/db/queries";
import { NewsletterSignup } from "@/components/newsletter-signup";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [verdictStats, mostContested, tools] = await Promise.all([
    getVerdictStats(),
    getMostContested(),
    getLatestTools(),
  ]);

  // Find the most contested tool for the "Your Vote Changes the Verdict" example
  const contested = mostContested[0];
  const contestedShipCount = contested?.shipCount ?? 3;
  const contestedSkipCount = contested?.skipCount ?? 4;
  const contestedVerdict = contestedShipCount > contestedSkipCount ? "Ship" : "Skip";

  return (
    <div className="space-y-0 -mx-4 sm:-mx-6 -mt-24 pt-0">

      {/* ═══════════════════════════════════════════
          1. HERO
          ═══════════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-[#6c5ce7] to-[#5a4bd1] text-white px-6 sm:px-10 py-20 sm:py-28 text-center">
        <p className="text-[12px] font-bold tracking-[3px] uppercase opacity-80 mb-4">
          Ship or Skip
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] max-w-2xl mx-auto">
          Should you use that AI tool? Seven critics weigh in daily.
        </h1>
        <p className="mt-5 text-[16px] sm:text-lg opacity-85 max-w-xl mx-auto leading-relaxed">
          We test AI tools so you don&apos;t have to. Sign up to vote, challenge our panel, and help shape the verdict.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/sign-up"
            className="inline-flex items-center justify-center gap-2 bg-white text-[#6c5ce7] font-bold text-[15px] px-8 py-3.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            Create Account
          </Link>
          <Link
            href="#newsletter"
            className="inline-flex items-center justify-center gap-2 border-[1.5px] border-white/50 text-white font-semibold text-[15px] px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
          >
            Subscribe to Newsletter
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2. YOUR VOTE CHANGES THE VERDICT
          ═══════════════════════════════════════════ */}
      <section className="bg-[#fafaff] px-6 sm:px-10 py-16 sm:py-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold text-[#6c5ce7] uppercase tracking-[2px] mb-3">
              Your Vote Changes the Verdict
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Our panelists listen. Your voice shapes the outcome.
            </h2>
            <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-lg mx-auto">
              When the community disagrees with the panel, our reviewers revisit their verdict. Enough votes can flip a Ship to a Skip — or rescue a tool the panel dismissed.
            </p>
          </div>

          {/* Example card */}
          <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-[11px] text-gray-400 font-semibold">EXAMPLE</p>
                  <p className="text-xl font-extrabold text-gray-900 mt-0.5">
                    {contested?.name ?? "Notion AI"}
                  </p>
                </div>
                <span className={`text-[12px] font-bold px-3 py-1 rounded-full ${
                  contestedVerdict === "Skip"
                    ? "bg-red-50 text-red-500"
                    : "bg-[#eeeefe] text-[#5558e3]"
                }`}>
                  Panel: {contestedVerdict} ({contestedShipCount}–{contestedSkipCount})
                </span>
              </div>
            </div>
            <div className="p-5 bg-green-50/50">
              <div className="flex h-2 rounded-full overflow-hidden mb-3">
                <div className="bg-[#6c5ce7]" style={{ width: "73%" }} />
                <div className="bg-gray-200 flex-1" />
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[13px] text-gray-700">
                  <strong className="text-[#6c5ce7]">73%</strong> of users voted <strong>Ship</strong>
                </p>
                <p className="text-[11px] text-gray-400">842 votes</p>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-[#eeeefe] flex items-center gap-3">
              <span className="text-lg">&#x1F504;</span>
              <div>
                <p className="text-[13px] font-bold text-[#5558e3]">Verdict Overturned</p>
                <p className="text-[11px] text-gray-500">2 panelists changed their vote after community feedback</p>
              </div>
            </div>
          </div>

          {/* 3 participation cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 max-w-lg sm:max-w-none mx-auto">
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x1F5F3;</p>
              <p className="text-[14px] font-bold text-gray-900">Vote</p>
              <p className="text-[12px] text-gray-500 mt-1">Cast Ship or Skip on every tool</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x1F4AC;</p>
              <p className="text-[14px] font-bold text-gray-900">Comment</p>
              <p className="text-[12px] text-gray-500 mt-1">Share your real-world experience</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl mb-2">&#x26A1;</p>
              <p className="text-[14px] font-bold text-gray-900">Challenge</p>
              <p className="text-[12px] text-gray-500 mt-1">Disagree? Make the panel reconsider</p>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white font-bold text-[15px] px-8 py-3.5 rounded-xl transition-colors"
            >
              Sign Up to Vote <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          3. HOW IT WORKS TEASER
          ═══════════════════════════════════════════ */}
      <section className="bg-white px-6 sm:px-10 py-16 sm:py-20 border-y border-gray-100">
        <div className="max-w-2xl mx-auto">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[2px] text-center mb-8">
            How It Works
          </p>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-4 justify-center">
            {[
              { step: "1", title: "Submit a tool", desc: "Suggest any AI tool for review" },
              { step: "2", title: "7 critics review it", desc: "Each scores independently" },
              { step: "3", title: "Community weighs in", desc: "Vote, comment, challenge" },
            ].map((item) => (
              <div key={item.step} className="flex sm:flex-col items-center sm:items-center gap-4 sm:gap-0 sm:text-center flex-1">
                <div className="size-10 rounded-xl bg-[#eeeefe] text-[#6c5ce7] font-bold flex items-center justify-center shrink-0 sm:mb-3">
                  {item.step}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-gray-900">{item.title}</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/how-it-works"
              className="text-[13px] text-[#6c5ce7] font-semibold hover:text-[#5a4bd1] transition-colors"
            >
              Learn more about how it works <ArrowRight className="size-3.5 inline ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          4. MEET THE PANEL
          ═══════════════════════════════════════════ */}
      <section className="bg-[#fafaff] px-6 sm:px-10 py-16 sm:py-20">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[2px] text-center mb-8">
          Meet the Panel
        </p>
        <div className="flex flex-wrap gap-4 justify-center max-w-2xl mx-auto">
          {reviewers.map((r) => (
            <div key={r.id} className="text-center w-[80px]">
              <img
                src={getReviewerAvatar(r.avatar, 64)}
                alt={r.name}
                className="size-14 rounded-full bg-gray-100 mx-auto mb-2"
              />
              <p className="text-[11px] font-bold text-gray-900 leading-tight">
                {r.name.replace("The ", "")}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                {r.style}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          5. STATS / SOCIAL PROOF
          ═══════════════════════════════════════════ */}
      <section className="bg-white px-6 sm:px-10 py-12 border-y border-gray-100">
        <div className="flex flex-wrap gap-8 sm:gap-12 justify-center text-center">
          {[
            { value: `${tools.length}+`, label: "Tools Reviewed" },
            { value: `${(tools.length * 7).toLocaleString()}+`, label: "Expert Reviews" },
            { value: `${verdictStats.shipRate}%`, label: "Ship Rate" },
          ].map((stat, i, arr) => (
            <div key={stat.label} className="flex items-center gap-8 sm:gap-12">
              <div>
                <p className="text-3xl sm:text-4xl font-extrabold text-gray-900">{stat.value}</p>
                <p className="text-[11px] text-gray-400 mt-1">{stat.label}</p>
              </div>
              {i < arr.length - 1 && (
                <div className="hidden sm:block w-px h-10 bg-gray-200" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          6. NEWSLETTER BAND
          ═══════════════════════════════════════════ */}
      <section id="newsletter" className="bg-gray-900 text-white px-6 sm:px-10 py-16 sm:py-20">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Get the verdict before everyone else.
          </h2>
          <p className="mt-3 text-gray-400 text-[15px] leading-relaxed">
            One tool. One verdict. Every morning. Not ready to sign up? Subscribe to our newsletter instead.
          </p>
          <div className="mt-6">
            <NewsletterSignup dark />
          </div>
        </div>
      </section>
    </div>
  );
}
