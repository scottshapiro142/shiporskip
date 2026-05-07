interface TickerBarProps {
  tools: Array<{
    name: string;
    verdict: string;
    date: string;
  }>;
}

export function TickerBar({ tools }: TickerBarProps) {
  const tickerItems = tools.map((tool) => ({
    name: tool.name,
    verdict: tool.verdict,
    date: tool.date,
  }));

  return (
    <div className="border-b border-[#241830] bg-[#0B0610] overflow-hidden">
      <div className="flex items-center font-mono text-[11px] tracking-[0.04em] uppercase text-[#9B8FA8] py-2.5 whitespace-nowrap animate-ticker">
        {[...tickerItems, ...tickerItems].map((item, i) => (
          <div key={i} className="inline-flex items-center gap-2.5 px-7 border-r border-[#241830]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.verdict === 'skip'
                  ? 'bg-[oklch(0.68_0.22_25)]'
                  : 'bg-[oklch(0.78_0.18_150)]'
              }`}
            />
            <span className="text-[#F2EAF5]">{item.name}</span>
            <span
              className={`font-semibold ${
                item.verdict === 'skip'
                  ? 'text-[oklch(0.68_0.22_25)]'
                  : 'text-[oklch(0.78_0.18_150)]'
              }`}
            >
              {item.verdict === 'ship' ? 'Ship' : item.verdict === 'skip' ? 'Skip' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
