import { useState, useRef } from 'react'

// ─── Theme data ───────────────────────────────────────────────────────────────

const LOGO_DOMAINS = {
  NVDA: 'nvidia.com', MSFT: 'microsoft.com', AMD: 'amd.com',
  AAPL: 'apple.com',  IBIT: 'blackrock.com', PLTR: 'palantir.com',
  LMT:  'lockheedmartin.com', RTX: 'rtx.com',
  COIN: 'coinbase.com', MSTR: 'strategy.com',
}
const CUSTOM_LOGOS = {
  MSTR: 'https://images.contentstack.io/v3/assets/bltb564490bc5201f31/blte8d867f76a689f4e/microstrategy-m-icon.svg',
}
const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24', AAPL: '#555',
  IBIT: '#f7931a', LMT: '#003087', RTX: '#cc0000', PLTR: '#1a1a2e',
  COIN: '#0052ff', MSTR: '#ff6b00',
}
const FULL_BLEED = new Set(['NVDA', 'AMD', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const THEME_DETAIL = {
  ai_infrastructure: {
    name:     'AI Infrastructure',
    color:    '#6500FF',
    etfTicker: 'SMH',
    etfName:   'VanEck Semiconductor ETF',
    perf7d:   6.8,
    spPerf7d: 2.1,
    chart7d:  [0, 0.8, 1.5, 2.9, 4.2, 5.4, 6.8],
    chartSP:  [0, 0.3, 0.7, 1.0, 1.4, 1.8, 2.1],
    exposure: {
      totalPct: 51.4,
      held: [
        { ticker: 'NVDA', portfolioPct: 22.0 },
        { ticker: 'MSFT', portfolioPct: 17.6 },
        { ticker: 'AMD',  portfolioPct: 11.8 },
      ],
    },
    constituents: [
      { ticker: 'NVDA', name: 'NVIDIA Corporation',     held: true,  price: 487.20, change: +4.2, portfolioPct: 22.0, positionValue: 6334, gainDollar: 2272, gainPct: 56.0 },
      { ticker: 'MSFT', name: 'Microsoft Corporation',  held: true,  price: 415.80, change: +1.8, portfolioPct: 17.6, positionValue: 5062, gainDollar:  500, gainPct: 11.0 },
      { ticker: 'AMD',  name: 'Advanced Micro Devices', held: true,  price: 178.40, change: +3.1, portfolioPct: 11.8, positionValue: 3390, gainDollar:  686, gainPct: 25.4 },
      { ticker: 'SMCI', name: 'Super Micro Computer',  held: false, price: 850.00, change: +2.8, portfolioPct: null },
      { ticker: 'PLTR', name: 'Palantir',               held: false, price:  94.60, change: +3.4, portfolioPct: null },
    ],
    tailwinds: [
      'Hyperscaler AI capex commitments continue to accelerate — Azure, AWS, and GCP all raised 2025 guidance',
      'NVDA Blackwell GPU shipments tracking ahead of schedule, expanding addressable market into inference workloads',
      'AMD MI300X gaining enterprise AI cluster traction, validating GPU stack broadening beyond a single vendor',
    ],
    headwinds: [
      'Valuation multiples stretched — sector at 35× forward earnings vs 5-year average of 24×',
      'Export restriction risk to China could clip 5–8% of NVDA revenue in H2 2025',
    ],
    analyst: {
      upgradeCount: 11,
      avgPT:     '$472',
      avgUpside: '24.8%',
      firms: ['Morgan Stanley', 'Goldman Sachs', 'Citi', 'Barclays', 'Needham'],
    },
    earnings: [
      { ticker: 'NVDA', name: 'NVIDIA Corporation',    day: 'Thursday', eps: '$7.24 est.' },
      { ticker: 'MSFT', name: 'Microsoft Corporation', day: 'Friday',   eps: '$3.11 est.' },
    ],
    agentThesis: {
      subheading: 'Why this theme is in focus right now',
      body: "AI Infrastructure is your strongest-performing theme this week at +6.8%, led by NVDA ahead of Thursday's print. You hold 51% portfolio exposure across NVDA, MSFT, and AMD — all three are constituents. The near-term catalyst is NVDA earnings: four consecutive beats have built credibility into the print, and consensus EPS is $7.24. A beat signals the hyperscaler capex cycle is intact and likely extends the current leg. AMD's Morgan Stanley upgrade this morning reinforces that GPU demand is broadening beyond a single vendor, which is structurally positive for the theme. Your exposure is at the upper end of conviction range — if Thursday beats, consider whether to lock gains on a portion of NVDA or let the position run into the next cycle.",
    },
  },

  defence_tech: {
    name:     'Defence Tech',
    color:    '#00BCD4',
    etfTicker: 'SHLD',
    etfName:   'Global X Defense Tech ETF',
    perf7d:   4.1,
    spPerf7d: 2.1,
    chart7d:  [0, 0.4, 0.9, 1.8, 2.6, 3.4, 4.1],
    chartSP:  [0, 0.3, 0.7, 1.0, 1.4, 1.8, 2.1],
    exposure: {
      totalPct: 0,
      held: [],
    },
    constituents: [
      { ticker: 'LMT',  name: 'Lockheed Martin', held: false, price: 482.50, change: +1.2, portfolioPct: null },
      { ticker: 'RTX',  name: 'RTX Corp.',        held: false, price: 128.30, change: +0.9, portfolioPct: null },
      { ticker: 'PLTR', name: 'Palantir',         held: false, price:  94.60, change: +3.4, portfolioPct: null },
    ],
    tailwinds: [
      'NATO member spending commitments at highest level since Cold War — structural multi-year demand',
      'US DoD AI budget up 22% year-on-year, directly benefiting PLTR government contracts',
    ],
    headwinds: [
      'Budget ceiling negotiations could delay near-term contract awards by 1–2 quarters',
      'Geopolitical de-escalation scenarios would reduce urgency in the spending cycle',
    ],
    analyst: {
      upgradeCount: 2,
      avgPT:     '$310',
      avgUpside: '18.2%',
      firms: ['Morgan Stanley', 'JPMorgan'],
    },
    earnings: [],
    agentThesis: {
      subheading: 'Rotation opportunity from your current positions',
      body: "You have no current exposure to Defence Tech, which is up +4.1% this week. NATO spending commitments and US DoD AI contract volume are driving a multi-year cycle that is structurally independent of the hyperscaler capex story. PLTR is the highest-conviction bridge — it has exposure to both AI Infrastructure and Defence Tech and currently sits outside your portfolio. Initiating a small position would diversify your thematic risk while maintaining AI exposure.",
    },
  },

  crypto_infrastructure: {
    name:     'Crypto Infrastructure',
    color:    '#F59E0B',
    etfTicker: 'BLOK',
    etfName:   'Amplify Blockchain Technology ETF',
    perf7d:   8.4,
    spPerf7d: 2.1,
    chart7d:  [0, 1.2, 2.5, 4.0, 5.8, 7.1, 8.4],
    chartSP:  [0, 0.3, 0.7, 1.0, 1.4, 1.8, 2.1],
    exposure: {
      totalPct: 5.9,
      held: [
        { ticker: 'IBIT', portfolioPct: 5.9 },
      ],
    },
    constituents: [
      { ticker: 'IBIT', name: 'iShares Bitcoin Trust', held: true,  price:  38.94, change: +3.8, portfolioPct: 5.9, positionValue: 1840, gainDollar: 310, gainPct: 20.3 },
      { ticker: 'COIN', name: 'Coinbase',               held: false, price: 218.40, change: +5.1, portfolioPct: null },
      { ticker: 'MSTR', name: 'MicroStrategy',          held: false, price: 412.50, change: +6.2, portfolioPct: null },
    ],
    tailwinds: [
      'Institutional Bitcoin ETF inflows at record pace — $800M single-session validates durable institutional demand',
      'BlackRock IBIT surpassed $27B AUM ahead of schedule, now the largest spot Bitcoin ETF globally',
    ],
    headwinds: [
      'Regulatory uncertainty remains — SEC guidance on crypto assets still evolving',
      'High correlation to risk-off macro sentiment — volatile in equity drawdown scenarios',
    ],
    analyst: {
      upgradeCount: 7,
      avgPT:     '$285',
      avgUpside: '+34% avg implied upside',
      firms: [],
    },
    earnings: [],
    agentThesis: {
      subheading: 'Bitcoin institutional adoption as a portfolio satellite',
      body: "You hold 5.9% exposure via IBIT — within thesis range for a crypto satellite position. IBIT is now the largest spot Bitcoin ETF globally at $27B AUM, with $800M single-session inflows this week confirming institutional demand is structural. The ETF wrapper eliminates custody risk while preserving BTC price exposure. Your current sizing is appropriate. Monitor institutional flow data weekly — sustained multi-session inflows above $500M/day would warrant reviewing whether to increase exposure to 8–10%.",
    },
  },
}

// ─── TickerLogo ───────────────────────────────────────────────────────────────

function TickerLogo({ ticker, size = 40 }) {
  const [failed, setFailed] = useState(false)
  const domain     = LOGO_DOMAINS[ticker]
  const bg         = BADGE_COLORS[ticker] || '#2A2A2A'
  const fullBleed  = FULL_BLEED.has(ticker)
  const padded     = PADDED.has(ticker)
  const inverted   = INVERTED.has(ticker)
  const radius     = Math.round(size * 0.25)

  if (!domain || failed) {
    return (
      <div style={{ width: size, height: size, borderRadius: radius, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: size * 0.22, fontWeight: 700, color: '#FFF' }}>{ticker.slice(0, 4)}</span>
      </div>
    )
  }
  return (
    <div style={{ width: size, height: size, borderRadius: radius, background: fullBleed ? 'transparent' : '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
      <img
        src={CUSTOM_LOGOS[ticker] || `https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{
          width: fullBleed ? '100%' : padded ? '88%' : '75%',
          height: fullBleed ? '100%' : padded ? '88%' : '75%',
          objectFit: fullBleed ? 'cover' : 'contain',
          ...(inverted ? { filter: 'invert(1)' } : {}),
        }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

// ─── DualLineChart ─────────────────────────────────────────────────────────────

function DualLineChart({ themeData, spData, color }) {
  const W = 320, H = 120
  const allVals = [...themeData, ...spData]
  const min   = Math.min(...allVals)
  const max   = Math.max(...allVals)
  const range = max - min || 1

  const toCoords = data => data.map((v, i) => [
    (i / (data.length - 1)) * W,
    H - 10 - ((v - min) / range) * (H - 20),
  ])

  function smoothPath(pts) {
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
      const cx = (x0 + x1) / 2
      d += ` C ${cx.toFixed(1)} ${y0.toFixed(1)}, ${cx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
    }
    return d
  }

  const tc    = toCoords(themeData)
  const sc    = toCoords(spData)
  const tp    = smoothPath(tc)
  const sp    = smoothPath(sc)
  const fillD = `${tp} L${W},${H} L0,${H}Z`
  const gradId = `tdg_${color.replace('#', '')}`

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillD} fill={`url(#${gradId})`} />
        <path d={sp} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="5 3" strokeLinecap="round" />
        <path d={tp} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={tc[tc.length - 1][0]} cy={tc[tc.length - 1][1]} r="4" fill={color} />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        {days.map((d, i) => (
          <span key={i} style={{ fontFamily: 'var(--font)', fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>{d}</span>
        ))}
      </div>
    </div>
  )
}

// ─── ThemeDetailScreen ────────────────────────────────────────────────────────

export default function ThemeDetailScreen({ themeId, onBack, onRebalancer, onTradeStack, onAddToBasket, onTrade, basketMode }) {
  const theme = THEME_DETAIL[themeId] || THEME_DETAIL.ai_infrastructure
  const { color } = theme
  const perfSign = theme.perf7d >= 0 ? '+' : ''
  const outperf  = (theme.perf7d - theme.spPerf7d).toFixed(1)
  const [thesisExpanded, setThesisExpanded] = useState(false)
  const [plusSheet, setPlusSheet] = useState(null) // { ticker, name }
  const [dragY, setDragY] = useState(0)
  const dragStart = useRef(null)

  function onDragStart(e) {
    dragStart.current = e.clientY
  }
  function onDragMove(e) {
    if (dragStart.current === null) return
    const delta = Math.max(0, e.clientY - dragStart.current)
    if (delta > 8) setDragY(delta)
  }
  function onDragEnd() {
    if (dragY > 80) {
      setPlusSheet(null)
      setDragY(0)
    } else {
      setDragY(0)
    }
    dragStart.current = null
  }

  // Dynamic card using theme color
  const themeCard = {
    background: `${color}14`,
    borderTop: `1px solid ${color}33`,
    borderRight: `1px solid ${color}33`,
    borderBottom: `1px solid ${color}33`,
    borderLeft: `3px solid ${color}`,
    borderRadius: 14, padding: 16,
  }

  // Section label using theme color
  const sectionLabel = { ...s.sectionLabel, color }

  return (
    <div style={s.screen}>

      {/* ── Sticky header ── */}
      <div style={s.header}>
        <button style={s.backBtn} onClick={onBack}>
          <svg width="10" height="17" viewBox="0 0 10 17" fill="none">
            <path d="M9 1L1.5 8.5L9 16" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span style={s.headerTitle}>{theme.name}</span>
        <div style={{ width: 34 }} />
      </div>

      {/* ── Scrollable content ── */}
      <div style={s.content}>
        <div style={{ padding: '20px 16px 180px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* 1 · Performance — integrated, no card border */}
          <div>
            <p style={sectionLabel}>Performance</p>
            <div style={{ marginBottom: 14 }}>
              <span style={{ fontFamily: 'var(--font-headline)', fontSize: 42, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-1.5px', lineHeight: 1 }}>
                {perfSign}{theme.perf7d.toFixed(1)}%
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB' }}>
                  {theme.etfTicker} vs S&P 500 +{theme.spPerf7d.toFixed(1)}% this week
                </span>
                {theme.perf7d > theme.spPerf7d && (
                  <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#00C896', background: 'rgba(0,200,150,0.1)', border: '1px solid rgba(0,200,150,0.25)', borderRadius: 999, padding: '1px 7px' }}>
                    +{outperf}% ahead
                  </span>
                )}
              </div>
            </div>
            {/* Chart with radial glow in theme color */}
            <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', padding: '16px 16px 12px' }}>
              <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 90% 55% at 50% 85%, ${color}28 0%, transparent 70%)`, pointerEvents: 'none' }} />
              <DualLineChart themeData={theme.chart7d} spData={theme.chartSP} color={color} />
              <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 18, height: 2.5, borderRadius: 2, background: color }} />
                  <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#D1D5DB' }}>{theme.etfTicker}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="18" height="4" viewBox="0 0 18 4">
                    <line x1="0" y1="2" x2="18" y2="2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="5 3" />
                  </svg>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#D1D5DB' }}>S&P 500</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2 · Agent Thesis — collapsible */}
          <div>
            <p style={sectionLabel}>Agent Thesis</p>
            <div style={themeCard}>
              <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color, letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 10px' }}>
                {theme.agentThesis.subheading}
              </p>
              <p style={{
                fontFamily: 'var(--font)', fontSize: 13, color: '#E5E7EB', margin: 0, lineHeight: 1.65,
                ...(!thesisExpanded ? {
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                } : {}),
              }}>
                {theme.agentThesis.body}
              </p>
              <button
                onClick={() => setThesisExpanded(e => !e)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 0 0', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color, letterSpacing: '0.01em' }}
              >
                {thesisExpanded ? 'Show less' : 'Why this? →'}
              </button>
            </div>
          </div>

          {/* 3 · Constituents — unified, held portfolio-style / not-held compact */}
          {(() => {
            const held    = theme.constituents.filter(c => c.held)
            const notHeld = theme.constituents.filter(c => !c.held)
            const hasMix  = held.length > 0 && notHeld.length > 0
            return (
              <div>
                {/* Section header with inline exposure stat */}
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
                  <p style={{ ...sectionLabel, margin: 0 }}>Constituents</p>
                  {theme.exposure.totalPct > 0 && (
                    <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                      {theme.exposure.totalPct.toFixed(1)}% portfolio exposure
                    </span>
                  )}
                </div>

                <div style={{ borderRadius: 14, overflow: 'hidden', background: 'rgba(255,255,255,0.03)' }}>

                  {/* Held — exact portfolio card layout */}
                  {held.map((c, i) => (
                    <div key={c.ticker} style={{
                      display: 'flex', alignItems: 'center', gap: 13,
                      padding: '14px 14px',
                      background: `${color}0D`,
                      borderBottom: (i < held.length - 1 || hasMix) ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    }}>
                      <TickerLogo ticker={c.ticker} size={44} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, marginBottom: 4 }}>
                          <span style={{ fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.2px' }}>{c.ticker}</span>
                          <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>· {c.name}</span>
                        </div>
                        <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color: '#00C896' }}>
                          +${c.gainDollar.toLocaleString()} · +{c.gainPct.toFixed(1)}%
                        </span>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px' }}>
                          ${c.positionValue.toLocaleString()}
                        </div>
                        <div style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>
                          {c.portfolioPct.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Hairline divider if mixed — no label, visual contrast carries it */}
                  {hasMix && (
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
                  )}

                  {/* Not held — ticker + name only, ghost + pill on right */}
                  {notHeld.map((c, i) => (
                    <div key={c.ticker} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '12px 14px',
                      borderBottom: i < notHeld.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    }}>
                      <TickerLogo ticker={c.ticker} size={40} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ fontFamily: 'var(--font-headline)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', display: 'block', marginBottom: 2 }}>{c.ticker}</span>
                        <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{c.name}</span>
                      </div>
                      <button
                        onClick={() => setPlusSheet({ ticker: c.ticker, name: c.name })}
                        style={{
                          width: 28, height: 28, borderRadius: 999,
                          border: '1.5px solid rgba(255,255,255,0.15)',
                          background: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                        <span style={{ fontFamily: 'var(--font)', fontSize: 16, fontWeight: 400, color: '#FFFFFF', lineHeight: 1, marginTop: -1 }}>+</span>
                      </button>
                    </div>
                  ))}

                </div>
              </div>
            )
          })()}

          {/* 5 · Earnings this week — catalyst, before tailwinds/headwinds */}
          {theme.earnings.length > 0 && (
            <div>
              <p style={sectionLabel}>Earnings This Week</p>
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 14, overflow: 'hidden' }}>
                {theme.earnings.map((e, i) => (
                  <div key={e.ticker} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 14px',
                    borderBottom: i < theme.earnings.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  }}>
                    <TickerLogo ticker={e.ticker} size={36} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontFamily: 'var(--font-headline)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', display: 'block', marginBottom: 2 }}>{e.ticker}</span>
                      <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>{e.name}</span>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color: '#FFFFFF' }}>{e.day}</div>
                      <div style={{ fontFamily: 'var(--font)', fontSize: 11, color, marginTop: 2 }}>{e.eps}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6 · Analyst View — insight-card style */}
          <div>
            <p style={sectionLabel}>Analyst View</p>
            <div style={themeCard}>
              {theme.analyst.upgradeCount > 0 ? (
                <>
                  {/* Top row: upgrade count + PT */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div>
                      <span style={{ fontFamily: 'var(--font-headline)', fontSize: 28, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.8px' }}>
                        {theme.analyst.upgradeCount}
                      </span>
                      <span style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', marginLeft: 7 }}>
                        analyst {theme.analyst.upgradeCount === 1 ? 'upgrade' : 'upgrades'}
                      </span>
                    </div>
                    <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>
                      PT {theme.analyst.avgPT}
                    </span>
                  </div>
                  {/* Conviction bar — upgrades normalised to 15 max */}
                  <div style={{ height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.08)', marginBottom: 10 }}>
                    <div style={{ height: '100%', borderRadius: 999, background: color, width: `${Math.min(100, (theme.analyst.upgradeCount / 15) * 100)}%` }} />
                  </div>
                  {/* Upside + last 30 days */}
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', margin: 0, lineHeight: 1.5 }}>
                    {theme.analyst.avgUpside} upside · last 30 days
                  </p>
                </>
              ) : (
                <p style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', margin: 0 }}>
                  No analyst upgrades in the last 30 days
                </p>
              )}
            </div>
          </div>

          {/* 7 · Tailwinds — always purple */}
          <div>
            <p style={{ ...s.sectionLabel, color: '#6500FF' }}>Tailwinds</p>
            <div style={{ ...s.bulletCard, borderLeft: '3px solid #6500FF' }}>
              {theme.tailwinds.map((t, i) => (
                <div key={i} style={{ display: 'flex', gap: 9, ...(i > 0 ? { marginTop: 11, paddingTop: 11, borderTop: '1px solid rgba(255,255,255,0.05)' } : {}) }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#6500FF', lineHeight: '1.5', flexShrink: 0 }}>↑</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', lineHeight: 1.55 }}>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 8 · Headwinds — always white/muted */}
          <div>
            <p style={{ ...s.sectionLabel, color: 'rgba(255,255,255,0.5)' }}>Headwinds</p>
            <div style={{ ...s.bulletCard, borderLeft: '1.5px solid rgba(255,255,255,0.2)' }}>
              {theme.headwinds.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 9, ...(i > 0 ? { marginTop: 11, paddingTop: 11, borderTop: '1px solid rgba(255,255,255,0.05)' } : {}) }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: '1.5', flexShrink: 0 }}>↓</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', lineHeight: 1.55 }}>{h}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* ── Fixed footer ── */}
      <div style={s.ctaRow}>
        {!basketMode && (
          <button style={s.ctaOutline} onClick={onRebalancer}>Rebalancer</button>
        )}
        <button style={{ ...s.ctaFill, flex: basketMode ? 'unset' : 1, width: basketMode ? '100%' : undefined }} onClick={onTradeStack}>
          {basketMode ? 'Launch TradeStack' : 'TradeStack'}
        </button>
      </div>

      {/* ── Plus action sheet ── */}
      {plusSheet && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => { setPlusSheet(null); setDragY(0) }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }}
          />
          {/* Inset card — matches AssetDetailScreen basket sheet */}
          <div
            style={{
              position: 'fixed', bottom: 66, left: 12, right: 12, zIndex: 50,
              background: 'linear-gradient(160deg, #1C0F3F 0%, #110A2A 60%, #0D0D1A 100%)',
              borderRadius: 24,
              padding: '20px 20px 28px',
              boxShadow: '0 -4px 60px rgba(101,0,255,0.25), 0 0 0 1px rgba(101,0,255,0.15)',
              transform: `translateY(${dragY}px)`,
              transition: dragY > 0 ? 'none' : 'transform 0.3s cubic-bezier(0.32,0.72,0,1)',
              touchAction: 'none',
            }}
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
          >
            {/* Handle */}
            <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.2)', margin: '0 auto 24px' }} />
            {/* Ticker context */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <TickerLogo ticker={plusSheet.ticker} size={40} />
              <div>
                <p style={{ fontFamily: 'var(--font-headline)', fontSize: 16, fontWeight: 700, color: '#FFFFFF', margin: 0, letterSpacing: '-0.2px' }}>{plusSheet.ticker}</p>
                <p style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.45)', margin: 0 }}>{plusSheet.name} · {theme.name}</p>
              </div>
            </div>
            {/* Actions */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => { setPlusSheet(null); onAddToBasket?.(plusSheet.ticker, theme) }}
                style={{
                  flex: 1, padding: '14px 0',
                  fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF',
                  background: 'transparent',
                  border: '1.5px solid #6600FF',
                  borderRadius: 999, cursor: 'pointer',
                }}
              >
                Add to Basket
              </button>
              <button
                onClick={() => { setPlusSheet(null); onTrade?.(plusSheet.ticker, theme) }}
                style={{
                  flex: 1, padding: '14px 0',
                  fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF',
                  background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
                  border: 'none', borderRadius: 999, cursor: 'pointer',
                }}
              >
                Trade
              </button>
            </div>
          </div>
        </>
      )}

    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  screen: {
    background: '#0A0A0A',
    minHeight: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    position: 'sticky', top: 0, zIndex: 20,
    background: 'rgba(10,10,10,0.95)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '72px 16px 12px',
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '4px 8px 4px 0', display: 'flex', alignItems: 'center', flexShrink: 0,
  },
  headerTitle: {
    fontFamily: 'var(--font-headline)', fontSize: 16, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  content: { flex: 1 },
  sectionLabel: {
    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    margin: '0 0 10px',
  },
  bulletCard: {
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 14, padding: '14px 16px',
  },
  ctaRow: {
    position: 'fixed', bottom: 86, left: 16, right: 16,
    display: 'flex', gap: 10, zIndex: 18,
  },
  ctaOutline: {
    flex: 1, padding: '13px 0',
    fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600,
    color: '#FFFFFF', background: 'transparent',
    border: '1.5px solid #6600FF',
    borderRadius: 999, cursor: 'pointer',
  },
  ctaFill: {
    flex: 1, padding: '13px 0',
    fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600,
    color: '#FFFFFF',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    border: 'none', borderRadius: 999, cursor: 'pointer',
  },
}
