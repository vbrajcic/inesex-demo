import { useState } from 'react'
import mockState from '../data/mockState'
import { usePrices } from '../context/PriceContext'

const { holdings, watchlist, memory, user } = mockState

const CLEARBIT_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  AAPL: 'apple.com',  IBIT: 'blackrock.com',  VTI:  'vanguard.com',
  PLTR: 'palantir.com', LMT: 'lockheedmartin.com', RTX: 'rtx.com',
}

const BADGE_COLORS_SIG = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24',
  AAPL: '#555555', IBIT: '#f7931a', VTI: '#cc0000',
  PLTR: '#1a1a3e', LMT:  '#003087', RTX: '#cc0000',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const ASSET_FUNDAMENTALS = {
  NVDA: { analystRatings: { priceTarget: 620,  upside: 27.2, analysts: 38, buy: 66, upgrades: 3 }, keyStats: { weekLow52: 435.98 } },
  MSFT: { analystRatings: { priceTarget: 520,  upside: 23.3, analysts: 51, buy: 71, upgrades: 2 }, keyStats: { weekLow52: 344.79 } },
  AMD:  { analystRatings: { priceTarget: 220,  upside: 23.3, analysts: 41, buy: 58, upgrades: 1 }, keyStats: { weekLow52: 129.47 } },
  AAPL: { analystRatings: { priceTarget: 240,  upside: 11.8, analysts: 45, buy: 55, upgrades: 2 }, keyStats: { weekLow52: 164.08 } },
  IBIT: { analystRatings: { priceTarget: null, upside: null, analysts: 0,  buy: 0,  upgrades: 0 }, keyStats: { weekLow52:  24.12 } },
  VTI:  { analystRatings: { priceTarget: null, upside: null, analysts: 0,  buy: 0,  upgrades: 0 }, keyStats: { weekLow52: 191.44 } },
}

const MARKET_STATUS = {
  state: 'after_hours',
  afterHoursChange: -0.80,
  afterHoursChangeUSD: -3.90,
}

const EARNINGS_HISTORY = {
  NVDA: [
    { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'beat' },
    { quarter: "Q1'25", result: 'beat' }, { quarter: "Q2'25", result: 'beat' },
  ],
  MSFT: [
    { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'beat' },
    { quarter: "Q1'25", result: 'miss' }, { quarter: "Q2'25", result: 'beat' },
  ],
  AMD: [
    { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'miss' },
    { quarter: "Q1'25", result: 'beat' }, { quarter: "Q2'25", result: 'beat' },
  ],
}

function TickerLogo({ ticker, size = 38 }) {
  const [failed, setFailed] = useState(false)
  const domain = CLEARBIT_DOMAINS[ticker]
  const bg = BADGE_COLORS_SIG[ticker] || '#2A2A2A'
  const fullBleed = FULL_BLEED.has(ticker)
  const padded    = PADDED.has(ticker)
  const inverted  = INVERTED.has(ticker)
  const containerBg = fullBleed ? 'transparent' : '#FFFFFF'
  const imgSize     = fullBleed ? '100%' : padded ? '88%' : '75%'
  const imgFit      = fullBleed ? 'cover' : 'contain'
  const imgFilter   = inverted ? 'invert(1)' : undefined

  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: containerBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, overflow: 'hidden',
    }}>
      {domain && !failed ? (
        <img
          src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
          alt={ticker}
          style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#FFFFFF' }}>
          {ticker.slice(0, 4)}
        </span>
      )}
    </div>
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getMemoryReference(insight) {
  const related = memory.signal_history.find(
    h => h.prompt_id === insight.prompt_id && h.action_taken === 'accepted'
  )
  if (!related) return null
  const action = memory.action_history.find(a => a.ticker === related.ticker && a.agent_suggested)
  if (!action) return null
  const sign = action.pnl_since_pct >= 0 ? '+' : ''
  return `You added ${related.ticker} on a similar insight — ${sign}${action.pnl_since_pct}% since.`
}

// ─── PriceSparkline ──────────────────────────────────────────────────────────

const NVDA_7D = [856, 869, 852, 868, 882, 897, 924.80]

function smoothPath(pts) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const cx = (x0 + x1) / 2
    d += ` C ${cx.toFixed(1)} ${y0.toFixed(1)}, ${cx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  return d
}

function PriceSparkline() {
  const W = 350, H = 80, PAD = 10
  const min = Math.min(...NVDA_7D)
  const max = Math.max(...NVDA_7D)
  const range = max - min || 1
  const xStep = W / (NVDA_7D.length - 1)

  const pts = NVDA_7D.map((v, i) => [
    i * xStep,
    PAD + ((max - v) / range) * (H - PAD * 2),
  ])

  const linePath = smoothPath(pts)
  const fillPath = `${linePath} L ${pts[pts.length - 1][0]} ${H} L ${pts[0][0]} ${H} Z`

  return (
    <div style={s.sparklineWrap}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5500FF" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#5500FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillPath} fill="url(#sparkGrad)" />
        <path d={linePath} fill="none" stroke="#5500FF" strokeWidth="2" strokeLinecap="round" />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill="#5500FF" />
      </svg>
      <div style={s.sparklineLabels}>
        <span style={s.sparkLabel}>7 days</span>
        <span style={s.sparkLabel}>Today</span>
      </div>
    </div>
  )
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M15 19L8 12L15 5" stroke="#FFFFFF" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
      <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <polyline points="12,7 12,12 15,15"
        stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── SignalDetailScreen ───────────────────────────────────────────────────────

export default function SignalDetailScreen({ insight, onBack, onTrade, onAddToBasket, onDismiss, onRebalance }) {
  const [rationaleExpanded, setRationaleExpanded] = useState(false)
  const { prices, openPrices } = usePrices()

  const isRotation = insight?.type === 'rotation'

  const holding    = holdings.find(h => h.ticker === insight.ticker)
  const watchEntry = !holding ? watchlist.find(w => w.ticker === insight.ticker) : null
  const asset      = holding || watchEntry

  const currentPrice = prices[insight.ticker] ?? asset?.current_price
  const openPrice    = openPrices[insight.ticker] ?? currentPrice
  const pctToday     = openPrice ? ((currentPrice - openPrice) / openPrice) * 100 : asset?.pct_change_today
  const analystPt    = asset?.analyst_pt
  const ptGapPct     = analystPt && currentPrice
    ? ((analystPt - currentPrice) / currentPrice * 100).toFixed(1)
    : null

  const memRef      = getMemoryReference(insight)
  const isPositive  = pctToday >= 0
  const pctLabel    = pctToday != null
    ? `${isPositive ? '+' : ''}${pctToday.toFixed(2)}%`
    : null

  // Insight type label
  const typeLabel = insight.type === 'earnings' ? 'Earnings Insight'
    : insight.type === 'analyst' ? 'Analyst Insight'
    : insight.type === 'theme' ? 'Theme Insight'
    : insight.type === 'rotation' ? 'Rotation Insight'
    : 'Agent Insight'

  // ── Rotation variant ─────────────────────────────────────────────────────────
  if (isRotation) {

    const DEFENCE_7D_PLTR = [19.2, 19.8, 20.1, 20.6, 21.0, 21.4, 21.8]
    const DEFENCE_7D_LMT  = [438, 441, 445, 449, 452, 456, 461]

    function normaliseSeries(data) {
      const min = Math.min(...data)
      const max = Math.max(...data)
      const range = max - min || 1
      return data.map(v => (v - min) / range)
    }

    const pltrNorm = normaliseSeries(DEFENCE_7D_PLTR)
    const lmtNorm  = normaliseSeries(DEFENCE_7D_LMT)
    const blended  = pltrNorm.map((v, i) => (v + lmtNorm[i]) / 2)

    const W = 350, H = 80, PAD = 10
    const xStep = W / (blended.length - 1)
    const pts = blended.map((v, i) => [
      i * xStep,
      PAD + (1 - v) * (H - PAD * 2),
    ])

    const linePath = smoothPath(pts)
    const fillPath = `${linePath} L ${pts[pts.length-1][0]} ${H} L ${pts[0][0]} ${H} Z`

    const TICKERS = [
      { ticker: 'PLTR', name: 'Palantir Technologies', price: 21.80, change: '+3.4%', changePos: true },
      { ticker: 'LMT',  name: 'Lockheed Martin',       price: 461.00, change: '+1.2%', changePos: true },
    ]

    return (
      <div style={s.screen}>

        {/* Header */}
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <div style={s.headerCenter}>
            <span style={{ ...s.headerLabel, color: '#00BCD4' }}>ROTATION INSIGHT</span>
            <span style={s.headerTicker}>Defence Tech</span>
          </div>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>

          {/* Theme performance line */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#00BCD4' }}>+4.2% this week</span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB' }}>· Defence Tech theme</span>
          </div>

          {/* Chart */}
          <div style={{ ...s.sparklineWrap, marginBottom: 24 }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
              <defs>
                <linearGradient id="defenceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#00BCD4" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#00BCD4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={fillPath} fill="url(#defenceGrad)" />
              <path d={linePath} fill="none" stroke="#00BCD4" strokeWidth="2" strokeLinecap="round" />
              <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3.5" fill="#00BCD4" />
            </svg>
            <div style={s.sparklineLabels}>
              <span style={s.sparkLabel}>7 days</span>
              <span style={s.sparkLabel}>Today</span>
            </div>
          </div>

          {/* Constituent ticker rows */}
          <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#00BCD4', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 10px' }}>CONSTITUENTS</p>
          <div style={{ marginBottom: 20 }}>
            {TICKERS.map((t, i) => (
              <div key={t.ticker} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                paddingTop: 10, paddingBottom: 10,
                borderBottom: i < TICKERS.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
              }}>
                <TickerLogo ticker={t.ticker} size={38} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>{t.ticker}</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: 0 }}>{t.name}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: '0 0 2px' }}>
                    ${t.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 500, color: t.changePos ? '#00C896' : '#FF4D4D', margin: 0 }}>
                    {t.change}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Why it's moving — agent card */}
          <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 10px' }}>What's driving the move</p>
          <div style={{ ...s.rationaleBlock, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={s.agentDot} />
              <span style={s.rationaleLabel}>Capital rotating into Defence Tech</span>
            </div>
            <p style={s.rationaleText}>
              Your AI Infrastructure holdings are 51% of portfolio. Defence Tech is where that same capital cycle is moving next — government AI contracts, NATO spend mandates, autonomous systems. PLTR bridges both themes directly. LMT is the prime contractor beneficiary.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, borderLeft: '3px solid #6500FF', padding: '10px 14px', marginBottom: 20 }}>
            <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 4px' }}>Analyst Backing</p>
            <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 400, color: 'rgba(255,255,255,0.7)', margin: 0, lineHeight: 1.4 }}>
              2 upgrades across PLTR and LMT in the last 30 days
            </p>
          </div>

          {/* Dismiss */}
          <button style={{ ...s.dismissLink, marginTop: 16 }} onClick={onDismiss}>
            Dismiss this insight
          </button>

        </div>

        {/* Single CTA */}
        <div style={s.footer}>
          <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={onRebalance}>
            Open in Rebalancer →
          </button>
        </div>

      </div>
    )
  }

  // ── Theme variant ────────────────────────────────────────────────────────────
  if (insight?.type === 'theme') {
    const THEME_7D = [26890, 27234, 27812, 28089, 28312, 28601, 28800]

    const W = 350, H = 80, PAD = 10
    const min = Math.min(...THEME_7D)
    const max = Math.max(...THEME_7D)
    const range = max - min || 1
    const xStep = W / (THEME_7D.length - 1)
    const pts = THEME_7D.map((v, i) => [
      i * xStep,
      PAD + ((max - v) / range) * (H - PAD * 2),
    ])
    const linePath = smoothPath(pts)
    const fillPath = `${linePath} L ${pts[pts.length-1][0]} ${H} L ${pts[0][0]} ${H} Z`

    const THEME_TICKERS = [
      { ticker: 'NVDA', name: 'NVIDIA Corp.',          held: true, value: 6334,  weight: 22.0 },
      { ticker: 'MSFT', name: 'Microsoft Corp.',        held: true, value: 5062,  weight: 17.6 },
      { ticker: 'AMD',  name: 'Advanced Micro Devices', held: true, value: 3390,  weight: 11.8 },
    ]

    const BADGE_COLORS_THEME = {
      NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24',
    }

    return (
      <div style={s.screen}>

        {/* Header */}
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <div style={s.headerCenter}>
            <span style={s.headerLabel}>THEME INSIGHT</span>
            <span style={s.headerTicker}>AI Infrastructure</span>
          </div>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>

          {/* Performance line */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#6500FF' }}>+6.8% this week</span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB' }}>· AI Infrastructure theme</span>
          </div>

          {/* Chart */}
          <div style={{ ...s.sparklineWrap, marginBottom: 24 }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
              <defs>
                <linearGradient id="themeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#5500FF" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#5500FF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={fillPath} fill="url(#themeGrad)" />
              <path d={linePath} fill="none" stroke="#5500FF" strokeWidth="2" strokeLinecap="round" />
              <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3.5" fill="#5500FF" />
            </svg>
            <div style={s.sparklineLabels}>
              <span style={s.sparkLabel}>7 days</span>
              <span style={s.sparkLabel}>Today</span>
            </div>
          </div>

          {/* Constituents */}
          <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 10px' }}>CONSTITUENTS</p>
          <div style={{ marginBottom: 20 }}>
            {THEME_TICKERS.map((t, i) => (
              <div key={t.ticker} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                paddingTop: 10, paddingBottom: 10,
                borderBottom: i < THEME_TICKERS.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
              }}>
                <TickerLogo ticker={t.ticker} size={38} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: '0 0 2px' }}>{t.ticker}</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: 0 }}>{t.name}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: '0 0 2px' }}>
                    ${t.value.toLocaleString('en-US')}
                  </p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: 0 }}>
                    {t.weight}%
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Why it's moving */}
          <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 10px' }}>What's driving the move</p>
          <div style={{ ...s.rationaleBlock, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={s.agentDot} />
              <span style={s.rationaleLabel}>AI Infrastructure up 6.8% this week</span>
            </div>
            <p style={s.rationaleText}>
              NVDA earnings Thursday are the near-term catalyst — a beat signals the next leg of the capex cycle. AMD's Morgan Stanley upgrade this morning reinforces that the GPU stack is broadening beyond NVDA. You hold 51% across all three names. Your $7,200 cash gives you room to add conviction.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, borderLeft: '3px solid #6500FF', padding: '10px 14px', marginBottom: 20 }}>
            <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 4px' }}>Analyst Backing</p>
            <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 400, color: 'rgba(255,255,255,0.7)', margin: 0, lineHeight: 1.4 }}>
              11 upgrades across NVDA, MSFT, and AMD in the last 30 days
            </p>
          </div>

          {/* Dismiss */}
          <button style={{ ...s.dismissLink, marginTop: 16 }} onClick={onDismiss}>
            Dismiss this insight
          </button>

        </div>

        {/* Single CTA */}
        <div style={s.footer}>
          <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={onAddToBasket}>
            Open in TradeStack →
          </button>
        </div>

      </div>
    )
  }

  // ── Earnings Multi variant ────────────────────────────────────────────────────
  if (insight?.type === 'earnings_multi') {
    const BADGE = { NVDA: '#76b900', MSFT: '#00a4ef' }

    return (
      <div style={s.screen}>
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <div style={s.headerCenter}>
            <span style={{ ...s.headerLabel, color: '#F59E0B' }}>EARNINGS INSIGHT</span>
            <span style={s.headerTicker}>This Week</span>
          </div>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>

          {/* Agent context */}
          <div style={{ ...s.rationaleBlock, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={s.agentDot} />
              <span style={s.rationaleLabel}>Two positions report this week</span>
            </div>
            <p style={s.rationaleText}>{insight.context}</p>
          </div>

          {/* Per-ticker earnings cards */}
          {insight.earnings.map((e, i) => (
            <div key={e.ticker} style={{
              background: '#161616',
              border: '1px solid rgba(245,158,11,0.15)',
              borderLeft: '3px solid rgba(245,158,11,0.6)',
              borderRadius: 14,
              padding: '14px 16px',
              marginBottom: 12,
            }}>
              {/* Ticker row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <TickerLogo ticker={e.ticker} size={38} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>{e.ticker}</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 400, color: '#D1D5DB', margin: 0 }}>{e.name}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: '#F59E0B', margin: 0 }}>{e.when}</p>
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 600, color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 2px' }}>EPS Est.</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>{e.eps_est}</p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 600, color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 2px' }}>Rev Est.</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>{e.rev_est}</p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 600, color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 2px' }}>Your Position</p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
                    {(() => {
                      const h = holdings.find(h => h.ticker === e.ticker)
                      const val = h ? Math.round(h.value_usd).toLocaleString('en-US') : null
                      return val ? `$${val} · ${e.weight_pct}%` : `${e.weight_pct}%`
                    })()}
                  </p>
                </div>
              </div>

              {/* Agent note */}
              <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: 'rgba(255,255,255,0.65)', margin: '0 0 12px', lineHeight: 1.5 }}>{e.agent_note}</p>

              {/* Per-ticker CTA */}
              <button
                style={{ ...s.ctaPrimary, width: '100%', padding: '11px 0', fontSize: 13 }}
                onClick={() => onTrade && onTrade(e.ticker)}
              >
                Review {e.ticker} →
              </button>
            </div>
          ))}

          <button style={s.dismissLink} onClick={onDismiss}>
            Dismiss this insight
          </button>

        </div>
      </div>
    )
  }

  // ── Loop Close variant ────────────────────────────────────────────────────────
  if (insight?.type === 'loop_close') {
    const loop = insight.loop
    const BADGE = { NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24' }

    return (
      <div style={s.screen}>
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <div style={s.headerCenter}>
            <span style={{ ...s.headerLabel, color: '#00C896' }}>LOOP CLOSE</span>
            <span style={s.headerTicker}>AI Infrastructure</span>
          </div>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>

          {/* What was done */}
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: '12px 14px', marginBottom: 14 }}>
            <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#00C896', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>EXECUTED · {loop.executed_at}</p>
            <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 600, color: '#FFFFFF', margin: 0 }}>{loop.action_summary}</p>
          </div>

          {/* Performance since */}
          {(() => {
            const USD_SINCE = { NVDA: 764, MSFT: 219, AMD: 95 }
            return (
              <>
                <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 8px' }}>Since Jan 18 rebalance</p>
                <div style={{ marginBottom: 14 }}>
                  {loop.positions.map((p, i) => {
                    const h = holdings.find(h => h.ticker === p.ticker)
                    return (
                      <div key={p.ticker} style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        paddingTop: 10, paddingBottom: 10,
                        borderBottom: i < loop.positions.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                      }}>
                        <TickerLogo ticker={p.ticker} size={36} />
                        {/* Left — ticker · name, gain below */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                          <span style={{ display: 'flex', alignItems: 'baseline' }}>
                            <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.02em', flexShrink: 0 }}>{p.ticker}</span>
                            <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', flexShrink: 0, margin: '0 2px' }}> · </span>
                            <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{p.name}</span>
                          </span>
                          <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#00C896' }}>
                            +${USD_SINCE[p.ticker]?.toLocaleString() ?? '—'} · +{p.pct_since}%
                          </span>
                        </div>
                        {/* Right — value + weight */}
                        {h && (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                            <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
                              ${Math.round(h.value_usd).toLocaleString('en-US')}
                            </span>
                            <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#D1D5DB' }}>
                              {h.weight_pct.toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            )
          })()}

          {/* Portfolio impact — green-sided card */}
          <div style={{ background: '#161616', borderRadius: 12, borderLeft: '3px solid #00C896', padding: '12px 14px', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: '#D1D5DB', margin: 0 }}>Portfolio impact since execution</p>
            <p style={{ fontFamily: 'var(--font)', fontSize: 17, fontWeight: 700, color: '#00C896', margin: 0 }}>+${loop.portfolio_impact_usd.toLocaleString()}</p>
          </div>

          {/* Agent note */}
          <div style={{ ...s.rationaleBlock, padding: '12px 14px', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={s.agentDot} />
              <span style={s.rationaleLabel}>Since your last rebalance</span>
            </div>
            <p style={{ ...s.rationaleText, fontSize: 13 }}>{loop.agent_note}</p>
          </div>

        </div>

        {/* Fixed footer */}
        <div style={s.footer}>
          <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={onBack}>
            Back to portfolio
          </button>
        </div>

      </div>
    )
  }

  // ── Default variant ──────────────────────────────────────────────────────────
  return (
    <div style={s.screen}>

      {/* ── Header ── */}
      <div style={s.header}>
        <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
        <div style={s.headerCenter}>
          <span style={s.headerLabel}>{typeLabel}</span>
          <span style={s.headerTicker}>{insight.ticker}</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      {/* ── Scrollable body ── */}
      <div style={s.body}>

        {/* Portfolio holding card */}
        {holding && (() => {
          const gainUSD  = (currentPrice - holding.avg_cost) * holding.shares
          const gainPct  = ((currentPrice - holding.avg_cost) / holding.avg_cost) * 100
          const posValue = currentPrice * holding.shares
          const isGain   = gainUSD >= 0
          return (
            <div style={{
              background: '#161616',
              borderRadius: 12,
              borderLeft: '3px solid #6500FF',
              padding: '14px 16px',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TickerLogo ticker={holding.ticker} size={36} />
                <div>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF', margin: '0 0 2px' }}>
                    {holding.ticker} · {holding.name}
                  </p>
                  <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: isGain ? '#00C896' : '#FF4D4D', margin: 0 }}>
                    {isGain ? '+' : ''}${Math.abs(gainUSD).toLocaleString('en-US', { maximumFractionDigits: 0 })} · {isGain ? '+' : ''}{gainPct.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: '0 0 2px' }}>
                  ${posValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </p>
                <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: 0 }}>
                  {holding.weight_pct}%
                </p>
              </div>
            </div>
          )
        })()}

        {/* Agent observation */}
        <div style={s.rationaleBlock}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <span style={s.agentDot} />
            <span style={s.rationaleLabel}>
              {insight.type === 'earnings' ? 'Reports Thursday after close' : 'Analyst move today'}
            </span>
          </div>
          <div style={s.rationaleHeader}>
            <p style={s.rationaleText}>
              {rationaleExpanded
                ? insight.context
                : insight.context.split('.')[0] + '.'}
            </p>
          </div>
          {memRef && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 10 }}>
              <ClockIcon />
              <p style={s.memRef}>{memRef}</p>
            </div>
          )}
          {user.trust_score <= 2 && !rationaleExpanded && (
            <button onClick={() => setRationaleExpanded(true)} style={s.whyBtn}>
              Why this?
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ marginLeft: 4 }}>
                <path d="M6 9L12 15L18 9" stroke="#5500FF" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {user.trust_score <= 2 && rationaleExpanded && (
            <button onClick={() => setRationaleExpanded(false)} style={s.whyBtn}>
              Show less
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ marginLeft: 4 }}>
                <path d="M18 15L12 9L6 15" stroke="#5500FF" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        {/* Earnings track record — card */}
        {(() => {
          const earningsData = EARNINGS_HISTORY[insight.ticker]
          if (!earningsData?.length) return null
          const beats = earningsData.filter(e => e.result === 'beat').length
          const leftLabel = insight.type === 'earnings' ? 'Earnings history' : 'Track record'
          return (
            <div style={{ background: '#161616', borderRadius: 12, borderLeft: '3px solid #6500FF', padding: '14px 16px', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{leftLabel}</span>
                {beats >= 3 && (
                  <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#FFFFFF' }}>
                    {beats} beats in a row
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {earningsData.map(e => {
                  const isBeat = e.result === 'beat'
                  const isMiss = e.result === 'miss'
                  return (
                    <div key={e.quarter} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{
                        width: 12, height: 12, borderRadius: '50%',
                        background: isBeat ? '#6500FF' : 'transparent',
                        border: isMiss ? '1.5px solid rgba(255,255,255,0.7)' : !isBeat ? '1.5px solid rgba(255,255,255,0.2)' : 'none',
                      }} />
                      <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#D1D5DB', fontWeight: 500 }}>{e.quarter}</span>
                      <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 600, color: isBeat ? '#FFFFFF' : isMiss ? '#FFFFFF' : '#D1D5DB' }}>
                        {isBeat ? 'Beat' : isMiss ? 'Miss' : '—'}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })()}

        {/* Analyst view — SVG price gap bar */}
        {(() => {
          const fund = ASSET_FUNDAMENTALS[insight.ticker]
          if (!fund?.analystRatings?.priceTarget || !currentPrice) return null
          const low     = fund.keyStats.weekLow52
          const pt      = fund.analystRatings.priceTarget
          const current = currentPrice
          const upside  = fund.analystRatings.upside ?? (((pt - current) / current) * 100).toFixed(1)
          const analysts = fund.analystRatings.analysts
          const fillPct = Math.min(98, Math.max(2, ((current - low) / (pt - low)) * 100))

          return (
            <div style={{ background: '#161616', borderRadius: 12, borderLeft: '3px solid #6500FF', padding: '14px 16px', marginBottom: 24 }}>
              {/* Card header */}
              <div style={{ marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Analyst View</span>
              </div>

              {/* SVG bar with Buy % left and PT right above bar */}
              <svg width="100%" height="34" style={{ display: 'block', overflow: 'visible', marginBottom: 8 }}>
                {fund.analystRatings.buy > 0 && (
                  <text x="0" y="10" textAnchor="start" fontFamily="var(--font)" fontSize="12" fontWeight="600" fill="rgba(255,255,255,0.85)">
                    Buy {fund.analystRatings.buy}%
                  </text>
                )}
                <text x="100%" y="10" textAnchor="end" fontFamily="var(--font)" fontSize="12" fontWeight="600" fill="rgba(255,255,255,0.85)">
                  PT ${pt.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </text>
                <rect x="0" y="24" width="100%" height="4" rx="2" fill="rgba(255,255,255,0.1)" />
                <rect x="0" y="24" width={`${fillPct}%`} height="4" rx="2" fill="#6500FF" />
                <circle cx={`${fillPct}%`} cy="26" r="6" fill="rgba(101,0,255,0.3)" />
                <circle cx={`${fillPct}%`} cy="26" r="4" fill="#FFFFFF" />
              </svg>

              {/* Single summary line */}
              <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                +{upside}% upside{fund.analystRatings.upgrades > 0 ? ` · ${fund.analystRatings.upgrades} upgrade${fund.analystRatings.upgrades !== 1 ? 's' : ''} in the last 30 days` : ''}
              </p>
            </div>
          )
        })()}

        {/* Dismiss — low prominence text link */}
        <button style={s.dismissLink} onClick={onDismiss}>
          Dismiss this insight
        </button>

      </div>

      {/* ── Pinned footer — two execution CTAs ── */}
      <div style={s.footer}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={s.ctaOutline} onClick={onAddToBasket}>
            Add to basket
          </button>
          <button style={s.ctaPrimary} onClick={onTrade}>
            Trade {insight.ticker}
          </button>
        </div>
      </div>

    </div>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = {
  screen: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#0A0A0A',
    overflow: 'visible',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '72px 16px 16px',
    flexShrink: 0,
  },
  backBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
  },
  headerCenter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  headerLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#6500FF',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  headerTicker: {
    fontFamily: 'var(--font-headline)',
    fontSize: 20,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.3px',
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 16px 160px',
  },
  priceBlock: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 10,
    marginBottom: 20,
  },
  price: {
    fontFamily: 'var(--font)',
    fontSize: 36,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-1px',
    lineHeight: 1,
  },
  pctChange: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 500,
  },
  sparklineWrap: {
    marginBottom: 20,
    marginLeft: -4,
    marginRight: -4,
  },
  sparklineLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingLeft: 4,
    paddingRight: 4,
  },
  sparkLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    color: '#D1D5DB',
  },
  ptGapPill: {
    background: 'rgba(0,200,150,0.08)',
    border: '1px solid rgba(0,200,150,0.2)',
    borderRadius: 999,
    padding: '8px 14px',
    display: 'inline-flex',
    marginBottom: 20,
  },
  ptGapText: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: 'rgba(255,255,255,0.75)',
  },
  rationaleBlock: {
    background: '#161616',
    borderRadius: 12,
    padding: '14px 16px',
    borderLeft: '3px solid #5500FF',
    marginBottom: 14,
    boxShadow: '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
  },
  rationaleLabel: {
    fontFamily: 'var(--font)',
    fontSize: 10,
    fontWeight: 700,
    color: '#6500FF',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  rationaleHeader: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
  },
  agentDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: '#5500FF',
    flexShrink: 0,
    display: 'block',
    marginTop: 1,
  },
  rationaleText: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 400,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.55,
    margin: 0,
  },
  whyBtn: {
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 600,
    color: '#5500FF',
    padding: '8px 0 0 0',
    letterSpacing: '0.01em',
  },
  memRefRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 24,
  },
  memRef: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 400,
    color: '#D1D5DB',
    fontStyle: 'italic',
    margin: 0,
    lineHeight: 1.5,
  },
  dismissLink: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#D1D5DB',
    padding: '4px 0',
    textAlign: 'left',
  },
  footer: {
    position: 'fixed',
    bottom: 86,
    left: 0,
    right: 0,
    padding: '12px 16px',
    background: 'none',
    zIndex: 10,
  },
  ctaPrimary: {
    flex: 1,
    padding: '13px 0',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    color: '#FFFFFF',
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    border: 'none',
    borderRadius: 999,
    cursor: 'pointer',
    letterSpacing: '0.01em',
  },
  ctaOutline: {
    flex: 1,
    padding: '13px 0',
    background: 'transparent',
    color: '#FFFFFF',
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    border: '1.5px solid #6600FF',
    borderRadius: 999,
    cursor: 'pointer',
    letterSpacing: '0.01em',
  },
}
