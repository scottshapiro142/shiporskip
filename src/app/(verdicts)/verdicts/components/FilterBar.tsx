'use client';

import { useState } from 'react';

export function FilterBar() {
  const [verdictFilter, setVerdictFilter] = useState('all');
  const [sortFilter, setSortFilter] = useState('newest');
  const [viewFilter, setViewFilter] = useState('list');

  return (
    <div className="flex items-center gap-6 py-4.5 border-b border-[#241830] font-mono text-[11px] tracking-[0.1em] uppercase text-[#9B8FA8] flex-wrap">
      {/* Verdict filters */}
      <div className="flex items-center gap-2">
        <span className="text-[#615469]">Verdict</span>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            verdictFilter === 'all'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setVerdictFilter('all')}
        >
          All
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            verdictFilter === 'ship'
              ? 'bg-[oklch(0.78_0.18_150)] text-[oklch(0.22_0.06_150)] border-transparent shadow-[0_4px_14px_-4px_oklch(0.78_0.18_150_/_0.5)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setVerdictFilter('ship')}
        >
          ◆ Ship
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            verdictFilter === 'skip'
              ? 'bg-[oklch(0.68_0.22_25)] text-[#2A0707] border-transparent shadow-[0_4px_14px_-4px_oklch(0.68_0.22_25_/_0.5)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setVerdictFilter('skip')}
        >
          ✕ Skip
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            verdictFilter === 'split'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setVerdictFilter('split')}
        >
          Split
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            verdictFilter === 'unanimous'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setVerdictFilter('unanimous')}
        >
          Unanimous
        </button>
      </div>

      {/* Sort filters */}
      <div className="flex items-center gap-2">
        <span className="text-[#615469]">Sort</span>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            sortFilter === 'newest'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setSortFilter('newest')}
        >
          Newest
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            sortFilter === 'score'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setSortFilter('score')}
        >
          Score
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            sortFilter === 'controversy'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setSortFilter('controversy')}
        >
          Controversy
        </button>
      </div>

      {/* View toggle */}
      <div className="flex items-center gap-2">
        <span className="text-[#615469]">View</span>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            viewFilter === 'list'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setViewFilter('list')}
        >
          List
        </button>
        <button
          className={`px-3 py-1.5 text-[10px] tracking-[0.12em] border border-[#33223F] transition-all duration-150 ${
            viewFilter === 'grid'
              ? 'bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-transparent shadow-[0_4px_14px_-4px_oklch(0.60_0.28_335_/_0.6)]'
              : 'bg-transparent text-[#9B8FA8] hover:text-[#F2EAF5]'
          }`}
          onClick={() => setViewFilter('grid')}
        >
          Grid
        </button>
      </div>

      {/* Search */}
      <div className="flex-1 min-w-[240px] max-w-[420px] ml-auto flex items-center gap-2.5 bg-black/30 border border-[#33223F] px-3.5 py-2">
        <span className="text-[oklch(0.72_0.28_340)] font-mono">/</span>
        <input
          type="text"
          placeholder="Search verdicts — tool, category, judge…"
          className="flex-1 bg-transparent border-none outline-none text-[#F2EAF5] font-mono text-[12px] tracking-[0.02em] placeholder:text-[#615469]"
        />
        <span className="text-[#615469] text-[10px]">⌘K</span>
      </div>
    </div>
  );
}
