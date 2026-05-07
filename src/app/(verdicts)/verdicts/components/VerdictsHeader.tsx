interface VerdictsHeaderProps {
  stats: {
    total: number;
    shipped: number;
    skipped: number;
    shipRate: number;
    unanimous: number;
  };
}

export function VerdictsHeader({ stats }: VerdictsHeaderProps) {
  return (
    <section className="grid grid-cols-[1fr_auto] gap-10 items-end py-14 border-b border-[#241830]">
      <div>
        <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#9B8FA8] flex items-center gap-3.5 mb-5">
          <span className="bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white px-2 py-0.5 font-bold">
            {stats.total}
          </span>
          <span>Every tool the panel has judged · 2025–2026</span>
          <span className="flex-0 w-20 h-px bg-[#33223F]" />
        </div>

        <h1 className="font-serif text-[clamp(80px,9vw,148px)] leading-[0.9] tracking-[-0.03em] mb-0 text-[#F2EAF5]">
          <em className="text-[oklch(0.72_0.28_340)] not-italic">Verdicts,</em>
          <br />
          on record.
        </h1>

        <p className="font-serif italic text-[22px] leading-[1.35] text-[#9B8FA8] max-w-[560px] mt-5">
          {stats.total} tribunals. Every vote, every dissent, every receipt — indexed and searchable.{" "}
          <span className="not-italic font-sans font-medium text-[#F2EAF5]">
            No retractions, no post-hoc edits.
          </span>
        </p>
      </div>

      <div className="flex gap-0 border border-[#33223F] bg-black/25">
        <div className="px-6 py-4.5 border-r border-[#33223F] min-w-[120px]">
          <div className="font-serif text-[40px] leading-none tracking-[-0.02em] text-[oklch(0.78_0.18_150)]">
            {stats.shipped}
          </div>
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9B8FA8] mt-2">
            Shipped
          </div>
        </div>
        <div className="px-6 py-4.5 border-r border-[#33223F] min-w-[120px]">
          <div className="font-serif text-[40px] leading-none tracking-[-0.02em] text-[oklch(0.68_0.22_25)]">
            {stats.skipped}
          </div>
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9B8FA8] mt-2">
            Skipped
          </div>
        </div>
        <div className="px-6 py-4.5 border-r border-[#33223F] min-w-[120px]">
          <div className="font-serif text-[40px] leading-none tracking-[-0.02em] text-[#F2EAF5]">
            {stats.shipRate}
            <span className="text-[18px] text-[#9B8FA8]">%</span>
          </div>
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9B8FA8] mt-2">
            Ship rate
          </div>
        </div>
        <div className="px-6 py-4.5">
          <div className="font-serif text-[40px] leading-none tracking-[-0.02em] text-[#F2EAF5]">
            {stats.unanimous}
          </div>
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9B8FA8] mt-2">
            Unanimous
          </div>
        </div>
      </div>
    </section>
  );
}
