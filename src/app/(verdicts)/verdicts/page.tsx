import { getAllVerdicts, getVerdictStats, getJudgeBehaviorStats, getCategoryStats, getMostContested } from "@/lib/db/queries";
import "./verdicts.css";
import type { Metadata, Viewport } from "next";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Ship or Skip — Verdicts",
};

export const viewport: Viewport = {
  width: "1440",
};

export default async function VerdictsPage() {
  const [tools, stats, judgeStats, categoryStats, contested] = await Promise.all([
    getAllVerdicts(),
    getVerdictStats(),
    getJudgeBehaviorStats(),
    getCategoryStats(),
    getMostContested(),
  ]);

  // Group tools by month
  const toolsByMonth = tools.reduce((acc, tool) => {
    const date = new Date(tool.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!acc[monthKey]) {
      acc[monthKey] = [];
    }
    acc[monthKey].push(tool);
    return acc;
  }, {} as Record<string, typeof tools>);

  const sortedMonths = Object.keys(toolsByMonth).sort().reverse();

  return (
    <>
      <div className="grain"></div>

      <div className="page">
        {/* Ticker Bar */}
        <div className="ticker-bar">
          <div className="ticker-inner">
            {[...tools.slice(0, 12), ...tools.slice(0, 12)].map((tool, i) => (
              <div key={i} className="tick-item">
                <span className={`dot ${tool.verdict === 'skip' ? 'skip' : ''}`}></span>
                <span className="tool">{tool.name}</span>
                <span className={tool.verdict === 'ship' ? 'verdict-s' : tool.verdict === 'skip' ? 'verdict-x' : ''}>
                  {tool.verdict === 'ship' ? 'Ship' : tool.verdict === 'skip' ? 'Skip' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <nav className="top">
          <a href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="wordmark">
              <span>Ship</span>
              <span className="slash">/</span>
              <span>Skip</span>
              <span className="dot"></span>
            </div>
          </a>
          <ul>
            <li><a href="/">Today</a></li>
            <li><a href="/verdicts" className="is-active">Verdicts</a></li>
            <li><a href="/panel">The Panel</a></li>
            <li><a href="/news">News</a></li>
            <li><a href="#">Archive</a></li>
            <li><a href="#">Submit</a></li>
          </ul>
          <div className="right">
            <a href="#" style={{ color: 'var(--ink-dim)', fontSize: '13px', textDecoration: 'none' }}>Sign in</a>
            <button className="sub-btn">Subscribe · Free</button>
          </div>
        </nav>

        {/* Masthead Meta */}
        <div className="masthead-meta">
          <div>Verdicts <b>№ 1 → № {stats.total}</b> · Est. Sept 2025</div>
          <div>Last drop <b style={{ color: 'var(--magenta)' }}>
            {tools[0]?.date} · {tools[0]?.name} · {tools[0]?.verdict === 'ship' ? `Ship ${tools[0]?.shipCount}-${tools[0]?.skipCount}` : `Skip ${tools[0]?.skipCount}-${tools[0]?.shipCount}`}
          </b></div>
          <div><b>{stats.total.toLocaleString()}</b> tools reviewed</div>
        </div>

        {/* Page Head */}
        <section className="page-head">
          <div>
            <div className="eyebrow">
              <span className="num">{stats.total}</span>
              <span>Every tool the panel has judged · 2025–2026</span>
              <span className="line"></span>
            </div>
            <h1 className="page-title">
              <em>Verdicts,</em><br />on record.
            </h1>
            <p className="sub">
              {stats.total} tribunals. Every vote, every dissent, every receipt — indexed and searchable.{" "}
              <b>No retractions, no post-hoc edits.</b>
            </p>
          </div>

          <div className="head-stats">
            <div className="st">
              <div className="v ship">{stats.shipped}</div>
              <div className="l">Shipped</div>
            </div>
            <div className="st">
              <div className="v skip">{stats.skipped}</div>
              <div className="l">Skipped</div>
            </div>
            <div className="st">
              <div className="v">{stats.shipRate}%</div>
              <div className="l">Ship rate</div>
            </div>
            <div className="st">
              <div className="v">{stats.unanimous}</div>
              <div className="l">Unanimous</div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-group">
            <span className="k">Verdict</span>
            <button className="chip-btn active">All</button>
            <button className="chip-btn ship">◆ Ship</button>
            <button className="chip-btn skip">✕ Skip</button>
            <button className="chip-btn">Split</button>
            <button className="chip-btn">Unanimous</button>
          </div>
          <div className="filter-group">
            <span className="k">Sort</span>
            <button className="chip-btn active">Newest</button>
            <button className="chip-btn">Score</button>
            <button className="chip-btn">Controversy</button>
          </div>
          <div className="filter-group">
            <span className="k">View</span>
            <button className="chip-btn active">List</button>
            <button className="chip-btn">Grid</button>
          </div>
          <div className="search">
            <span className="k">/</span>
            <input type="text" placeholder="Search verdicts — tool, category, judge…" />
            <span style={{ color: 'var(--ink-dimmer)', fontSize: '10px' }}>⌘K</span>
          </div>
        </div>

        {/* Body Grid */}
        <div className="body-grid">
          {/* Main Content */}
          <div>
            {/* List Header */}
            <div className="list-head">
              <div>№</div>
              <div>Tool · Summary</div>
              <div>Panel</div>
              <div>Category</div>
              <div>Score</div>
              <div className="right">Tally</div>
              <div></div>
            </div>

            {/* Verdict List */}
            <div className="verdict-list">
              {sortedMonths.map((monthKey, monthIndex) => {
                const toolsInMonth = toolsByMonth[monthKey];
                const [year, month] = monthKey.split('-');
                const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('default', {
                  month: 'long',
                });
                const monthShips = toolsInMonth.filter((t) => t.verdict === 'ship').length;
                const monthSkips = toolsInMonth.filter((t) => t.verdict === 'skip').length;
                const monthUnanimous = toolsInMonth.filter((t) => t.isUnanimous).length;

                return (
                  <div key={monthKey}>
                    {/* Month Marker */}
                    <div className="month-marker" style={monthIndex > 0 ? {} : { marginTop: '4px' }}>
                      <h3>
                        <em>{monthName}</em> {year}
                      </h3>
                      <div className="meta">
                        {toolsInMonth.length} verdicts · <b>Ship {monthShips}</b> · <b>Skip {monthSkips}</b> · {monthUnanimous} unanimous
                      </div>
                    </div>

                    {/* Tools */}
                    {toolsInMonth.map((tool, index) => {
                      const globalIndex = stats.total - Object.values(toolsByMonth)
                        .slice(0, sortedMonths.indexOf(monthKey))
                        .flat()
                        .concat(toolsInMonth.slice(0, index))
                        .length;

                      const isFeatured = index === 0 && monthIndex === 0;

                      return (
                        <a
                          key={tool.slug}
                          href={`/tool/${tool.slug}`}
                          className={`row ${tool.verdict === 'ship' ? 'is-ship' : tool.verdict === 'skip' ? 'is-skip' : ''} ${isFeatured ? 'featured' : ''}`}
                        >
                          {isFeatured && (
                            <span className="pin">Today&apos;s drop</span>
                          )}
                          <div className="issue">№ {globalIndex}</div>
                          <div className="tool">
                            <div className="name">
                              {tool.name}
                              <span className={`v-inline ${tool.verdict}`}>
                                {tool.verdict === 'ship' ? '◆ Ship' : '✕ Skip'}
                              </span>
                            </div>
                            <div className="desc">{tool.summary}</div>
                          </div>
                          <div className="panel-votes">
                            {tool.reviews.map((review, i) => {
                              return (
                                <span
                                  key={i}
                                  className={`v-pill ${review.verdict === 'ship' ? 's' : 'x'}`}
                                  title={`${review.reviewer?.name || 'Unknown'}: ${review.score}/100`}
                                  data-role={review.reviewer?.id || 'unknown'}
                                >
                                  {review.score}
                                </span>
                              );
                            })}
                          </div>
                          <div className="cat">
                            {tool.category}
                            <span>{tool.tagline}</span>
                          </div>
                          <div className="score">
                            {tool.score}
                            <span>/ 100</span>
                          </div>
                          <div className="arrow-open">→</div>
                        </a>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Load More */}
            <div className="load-more">
              <button className="load-more-btn">
                <span>Load more verdicts</span>
                <span className="load-more-key">↓</span>
              </button>
              <div className="load-more-info">
                Showing <b>{Object.values(toolsByMonth).flat().length}</b> of <b>{stats.total}</b> · Page <b>1 / {Math.ceil(stats.total / 20)}</b>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside>
            {/* Ship-o-meter */}
            <div className="panel-box">
              <div className="panel-header">
                <span>The Ship-o-meter</span>
                <span className="m">ALL TIME</span>
              </div>
              <div className="panel-content">
                <div className="meter">
                  <div className="meter-big-stat">
                    <span className="meter-num">{stats.shipRate}%</span>
                    <span className="meter-unit">Ship rate</span>
                  </div>
                  <div className="meter-ratio">
                    {stats.shipped} shipped · {stats.skipped} skipped · <b>We mostly say no.</b>
                  </div>
                  <div className="meter-bar">
                    <div className="meter-bar-ship" style={{ flex: stats.shipped }} />
                    <div className="meter-bar-skip" style={{ flex: stats.skipped }} />
                  </div>
                  <div className="meter-legend">
                    <span className="s">◆ Ship · {stats.shipped}</span>
                    <span className="x">✕ Skip · {stats.skipped}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Judge Behavior */}
            <div className="panel-box">
              <div className="panel-header">
                <span>Judge Behavior</span>
                <span className="m">SHIP RATE</span>
              </div>
              <div className="panel-content">
                <div className="j-behavior">
                  {judgeStats.map((judge) => (
                    <div key={judge.id} className={`j-row ${judge.id === 'builder' ? 'b' : judge.id === 'skeptic' ? 's' : judge.id === 'creator' ? 't' : 'u'}`}>
                      <div className="j-glyph">{judge.id[0].toUpperCase()}</div>
                      <div className="j-label">
                        {judge.name}
                        <span>{judge.role}</span>
                      </div>
                      <div className="j-rate">{judge.shipRate}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="panel-box">
              <div className="panel-header">
                <span>Browse by category</span>
                <span className="m">TOP 7</span>
              </div>
              <div className="panel-content">
                <div className="cat-list">
                  {categoryStats.map((cat) => (
                    <div key={cat.category} className="cat-row">
                      <span className="cat-name">{cat.category}</span>
                      <span className="cat-count">{cat.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Most Contested */}
            <div className="panel-box">
              <div className="panel-header">
                <span>Most contested</span>
                <span className="m">3–1 / 2–2</span>
              </div>
              <div className="panel-content">
                <div className="contro">
                  {contested.map((tool) => (
                    <div key={tool.name} className="contro-item">
                      <div className="contro-title">
                        {tool.name}
                        <span>{new Date(tool.date).toLocaleString('default', { month: 'short', day: 'numeric' })} · {tool.category}</span>
                      </div>
                      <div className="contro-tally">
                        <span className="s">{tool.shipCount}</span>–
                        <span className="x">{tool.skipCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="footer">
          <div>© 2026 Ship / Skip · No sponsors · No affiliate links</div>
          <div>Verdicts <b>№ 1 → № {stats.total}</b> · Updated daily <b>09:00 ET</b></div>
          <div>Made loudly in <b>NY / BER / BLR</b></div>
        </footer>
      </div>
    </>
  );
}
