interface Judge {
  id: string;
  name: string;
  role: string;
  shipRate: number;
}

interface Category {
  category: string;
  count: number;
}

interface Tool {
  name: string;
  date: string;
  category: string;
  shipCount: number;
  skipCount: number;
}

interface VerdictSidebarProps {
  stats: {
    total: number;
    shipped: number;
    skipped: number;
    shipRate: number;
    unanimous: number;
  };
  judgeStats: Judge[];
  categoryStats: Category[];
  contested: Tool[];
}

export function VerdictSidebar({ stats, judgeStats, categoryStats, contested }: VerdictSidebarProps) {
  return (
    <div className="flex flex-col gap-7">
      {/* Ship-o-meter */}
      <div className="bg-[#140B1C] border border-[#33223F]">
        <header className="flex justify-between items-center px-4.5 py-3.5 border-b border-[#33223F] bg-black/25 font-mono text-[10px] tracking-[0.14em] uppercase text-[#9B8FA8]">
          <span>The Ship-o-meter</span>
          <span className="text-[oklch(0.72_0.28_340)]">ALL TIME</span>
        </header>
        <div className="p-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-baseline gap-2.5">
              <span className="font-serif text-[64px] leading-none tracking-[-0.03em] text-[#F2EAF5]">
                {stats.shipRate}%
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#9B8FA8]">Ship rate</span>
            </div>
            <div className="font-serif italic text-[17px] leading-[1.4] text-[#9B8FA8] -mt-1.5">
              {stats.shipped} shipped · {stats.skipped} skipped ·{" "}
              <span className="not-italic font-sans font-semibold text-[oklch(0.78_0.18_150)]">
                We mostly say no.
              </span>
            </div>
            <div className="h-2 flex overflow-hidden mt-2">
              <div className="bg-[oklch(0.78_0.18_150)]" style={{ flex: stats.shipped }} />
              <div className="bg-[oklch(0.68_0.22_25)]" style={{ flex: stats.skipped }} />
            </div>
            <div className="flex justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#9B8FA8]">
              <span className="text-[oklch(0.78_0.18_150)]">◆ Ship · {stats.shipped}</span>
              <span className="text-[oklch(0.68_0.22_25)]">✕ Skip · {stats.skipped}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Judge Behavior */}
      <div className="bg-[#140B1C] border border-[#33223F]">
        <header className="flex justify-between items-center px-4.5 py-3.5 border-b border-[#33223F] bg-black/25 font-mono text-[10px] tracking-[0.14em] uppercase text-[#9B8FA8]">
          <span>Judge Behavior</span>
          <span className="text-[oklch(0.72_0.28_340)]">SHIP RATE</span>
        </header>
        <div className="p-5">
          <div className="flex flex-col gap-3.5">
            {judgeStats.map((judge) => (
              <div
                key={judge.id}
                className={`grid grid-cols-[24px_1fr_50px] gap-3 items-center ${
                  judge.shipRate >= 50
                    ? judge.id === 'builder'
                      ? 'builder-row'
                      : judge.id === 'strategist'
                      ? 'strategist-row'
                      : judge.id === 'futurist'
                      ? 'user-row'
                      : ''
                    : judge.id === 'skeptic'
                    ? 'skeptic-row'
                    : ''
                }`}
              >
                <div
                  className={`w-6 h-6 border flex items-center justify-center font-serif italic text-[14px] ${
                    judge.shipRate >= 50
                      ? judge.id === 'builder'
                        ? 'text-[oklch(0.78_0.18_150)] border-[color-mix(in_oklch,oklch(0.78_0.18_150),#000_50%)]'
                        : judge.id === 'strategist'
                        ? 'text-[oklch(0.72_0.28_340)] border-[color-mix(in_oklch,oklch(0.72_0.28_340),#000_40%)]'
                        : judge.id === 'futurist'
                        ? 'text-[#F2EAF5] border-[#F2EAF5]'
                        : 'text-[oklch(0.78_0.18_150)] border-[color-mix(in_oklch,oklch(0.78_0.18_150),#000_50%)]'
                      : judge.id === 'skeptic'
                      ? 'text-[oklch(0.68_0.22_25)] border-[color-mix(in_oklch,oklch(0.68_0.22_25),#000_50%)]'
                      : ''
                  }`}
                >
                  {judge.id[0].toUpperCase()}
                </div>
                <div className="text-[13px] text-[#F2EAF5]">
                  {judge.name}
                  <span className="block font-mono text-[9px] tracking-[0.1em] uppercase text-[#615469] mt-0.75">
                    {judge.role}
                  </span>
                </div>
                <div
                  className={`text-right font-serif text-[18px] tracking-[-0.01em] ${
                    judge.shipRate >= 50
                      ? judge.id === 'builder'
                        ? 'text-[oklch(0.78_0.18_150)]'
                        : judge.id === 'strategist'
                        ? 'text-[oklch(0.72_0.28_340)]'
                        : judge.id === 'futurist'
                        ? 'text-[#F2EAF5]'
                        : 'text-[oklch(0.78_0.18_150)]'
                      : judge.id === 'skeptic'
                      ? 'text-[oklch(0.68_0.22_25)]'
                      : ''
                  }`}
                >
                  {judge.shipRate}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Browse by Category */}
      <div className="bg-[#140B1C] border border-[#33223F]">
        <header className="flex justify-between items-center px-4.5 py-3.5 border-b border-[#33223F] bg-black/25 font-mono text-[10px] tracking-[0.14em] uppercase text-[#9B8FA8]">
          <span>Browse by category</span>
          <span className="text-[oklch(0.72_0.28_340)]">TOP 7</span>
        </header>
        <div className="p-5">
          <div className="flex flex-col gap-1.5">
            {categoryStats.map((cat) => (
              <div
                key={cat.category}
                className="flex justify-between items-center px-2.5 py-2 bg-black/20 border border-transparent cursor-pointer hover:border-[#33223F] transition-colors"
              >
                <span className="text-[13px] text-[#F2EAF5]">{cat.category}</span>
                <span className="font-mono text-[11px] text-[#9B8FA8]">{cat.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Contested */}
      <div className="bg-[#140B1C] border border-[#33223F]">
        <header className="flex justify-between items-center px-4.5 py-3.5 border-b border-[#33223F] bg-black/25 font-mono text-[10px] tracking-[0.14em] uppercase text-[#9B8FA8]">
          <span>Most contested</span>
          <span className="text-[oklch(0.72_0.28_340)]">3–1 / 2–2</span>
        </header>
        <div className="p-5">
          <div className="flex flex-col gap-2.5">
            {contested.map((tool) => (
              <div
                key={tool.name}
                className="grid grid-cols-[1fr_auto] gap-2.5 py-2.5 border-b border-dashed border-[#33223F] items-center last:border-b-0"
              >
                <div className="font-serif text-[18px] tracking-[-0.01em] text-[#F2EAF5] leading-[1.1]">
                  {tool.name}
                  <span className="block font-mono text-[9px] tracking-[0.1em] uppercase text-[#615469] mt-1 not-italic">
                    {new Date(tool.date).toLocaleString('default', { month: 'short', day: 'numeric' })} · {tool.category}
                  </span>
                </div>
                <div className="font-serif text-[18px]">
                  <span className="text-[oklch(0.78_0.18_150)]">{tool.shipCount}</span>–
                  <span className="text-[oklch(0.68_0.22_25)]">{tool.skipCount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
