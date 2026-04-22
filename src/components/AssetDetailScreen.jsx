import { useState, useRef } from 'react'
import { AITechThumbnail, DefenceThumbnail, CryptoThumbnail, EarningsThumbnail, MarketThumbnail } from './NewsThumbnails'

const MOCK = {
  NVDA: {
    fullName: 'NVIDIA Corporation',
    cardHeadline: 'Earnings Thursday',
    price: 487.20, changePercent: 4.2, changeUSD: 19.65,
    agentView: 'Reports Thursday after close — EPS est. $7.24. Your largest position at 22% of portfolio. Four consecutive earnings beats. AI Infrastructure has been the strongest theme this week ahead of the print.',
    analystRatings: { buy: 66, hold: 29, sell: 5, priceTarget: 620, upside: 27.2 },
    earnings: [
      { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'beat' },
      { quarter: "Q1'25", result: 'beat' }, { quarter: "Q2'25", result: 'beat' },
      { quarter: "Q3'25", result: 'upcoming' },
    ],
    keyStats: { marketCap: '$1.19T', volume24h: '42.3M', weekHigh52: '$974.00', weekLow52: '$435.98' },
    about: { sector: 'Electronic Technology · Semiconductors', description: 'NVIDIA designs graphics processing units (GPUs) and system-on-chip units for gaming, professional visualisation, data centre and automotive markets. Its CUDA platform underpins most modern AI training workloads.' },
    news: [
      { source: 'Reuters', headline: 'NVIDIA heads into earnings with AI demand at record highs, consensus EPS $7.24', time: '2h ago' },
      { source: 'Bloomberg', headline: 'Jensen Huang signals Blackwell shipments tracking ahead of schedule', time: '3h ago' },
      { source: 'WSJ', headline: 'Data centre capex boom shows no sign of slowing — NVDA key beneficiary', time: '1d ago' },
    ],
  },
  MSFT: {
    fullName: 'Microsoft Corporation',
    cardHeadline: 'Analyst upgrade today',
    price: 415.80, changePercent: 1.8, changeUSD: 7.35,
    agentView: 'Morgan Stanley raised PT to $520 this morning — 23% upside from current price. Your second largest position at 17.6% of portfolio. Earnings Friday after close.',
    analystRatings: { buy: 71, hold: 24, sell: 5, priceTarget: 520, upside: 23.3 },
    earnings: [
      { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'beat' },
      { quarter: "Q1'25", result: 'miss' }, { quarter: "Q2'25", result: 'beat' },
      { quarter: "Q3'25", result: 'upcoming' },
    ],
    keyStats: { marketCap: '$3.09T', volume24h: '22.1M', weekHigh52: '$468.35', weekLow52: '$344.79' },
    about: { sector: 'Technology Services · Software', description: 'Microsoft develops and licenses software, services, devices and solutions worldwide. Azure is the second-largest cloud platform globally, with Copilot AI features now embedded across the Microsoft 365 product suite.' },
    news: [
      { source: 'Bloomberg', headline: 'Microsoft Azure growth key metric heading into Friday earnings print', time: '1h ago' },
      { source: 'Reuters', headline: 'Morgan Stanley raises MSFT PT to $520 citing cloud and AI tailwinds', time: '4h ago' },
      { source: 'CNBC', headline: 'Copilot enterprise adoption rate running ahead of Street estimates', time: '1d ago' },
    ],
  },
  AMD: {
    fullName: 'Advanced Micro Devices',
    cardHeadline: 'Upgrade this morning',
    price: 178.40, changePercent: 3.1, changeUSD: 5.36,
    agentView: 'Morgan Stanley upgraded AMD this morning on the AI server refresh cycle. Your third largest position at 11.8% of portfolio — part of your AI Infrastructure theme exposure.',
    analystRatings: { buy: 58, hold: 35, sell: 7, priceTarget: 220, upside: 23.3 },
    earnings: [
      { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'miss' },
      { quarter: "Q1'25", result: 'beat' }, { quarter: "Q2'25", result: 'beat' },
      { quarter: "Q3'25", result: 'upcoming' },
    ],
    keyStats: { marketCap: '$289.0B', volume24h: '38.9M', weekHigh52: '$227.30', weekLow52: '$129.47' },
    about: { sector: 'Electronic Technology · Semiconductors', description: "AMD designs high-performance computing processors for PCs, workstations and data centres. Its EPYC server CPUs and Instinct GPUs are gaining data centre share in AI training and inference workloads." },
    news: [
      { source: 'Morgan Stanley', headline: 'AMD upgraded to Overweight — PT raised to $220 on AI server upgrade cycle', time: '6h ago' },
      { source: 'Reuters', headline: 'AMD Instinct MI300X GPU shipments tracking ahead of internal forecasts', time: '1d ago' },
      { source: "Barron's", headline: 'AMD vs NVDA: the case for the underdog in AI infrastructure', time: '2d ago' },
    ],
  },
  AAPL: {
    fullName: 'Apple Inc.',
    cardHeadline: 'Steady — next catalyst Q3',
    price: 214.24, changePercent: 0.5, changeUSD: 1.07,
    agentView: 'Steady. Reports next quarter. Your anchor position at 9.7% of portfolio — stable in the current volatility.',
    analystRatings: { buy: 55, hold: 38, sell: 7, priceTarget: 240, upside: 11.8 },
    earnings: [
      { quarter: "Q3'24", result: 'beat' }, { quarter: "Q4'24", result: 'beat' },
      { quarter: "Q1'25", result: 'miss' }, { quarter: "Q2'25", result: 'beat' },
      { quarter: "Q3'25", result: 'upcoming' },
    ],
    keyStats: { marketCap: '$3.23T', volume24h: '55.4M', weekHigh52: '$260.10', weekLow52: '$164.08' },
    about: { sector: 'Electronic Technology · Consumer Electronics', description: 'Apple designs, manufactures and markets smartphones, personal computers, tablets, wearables and accessories. The iPhone remains the primary revenue driver, complemented by a growing Services segment.' },
    news: [
      { source: 'Bloomberg', headline: 'Apple services revenue on track for record quarter, App Store resilient', time: '2h ago' },
      { source: 'Reuters', headline: 'iPhone 17 production ramp signals strong demand ahead of autumn launch', time: '1d ago' },
    ],
  },
  VTI: {
    fullName: 'Vanguard Total Stock Market ETF',
    cardHeadline: 'Broad market in focus',
    price: 228.50, changePercent: 0.6, changeUSD: 1.37,
    agentView: 'Broad market ETF tracking the CRSP US Total Market Index. Up 0.6% today. Your lowest-volatility holding at 8.1% of portfolio.',
    analystRatings: { buy: 0, hold: 0, sell: 0, priceTarget: null, upside: null },
    earnings: [],
    keyStats: { marketCap: '$375B AUM', volume24h: '3.8M', weekHigh52: '$242.00', weekLow52: '$191.44' },
    about: { sector: 'Finance · Index ETF', description: 'VTI tracks the CRSP US Total Market Index, providing exposure to approximately 4,000 US stocks across large, mid, small and micro-cap companies. Expense ratio 0.03%.' },
    news: [
      { source: 'Vanguard', headline: 'VTI sees $1.2B inflows as investors rotate from active to passive', time: '4h ago' },
      { source: 'Morningstar', headline: 'Total market index funds continue to outperform active peers over 10Y', time: '1d ago' },
    ],
  },
  IBIT: {
    fullName: 'iShares Bitcoin Trust ETF',
    cardHeadline: 'Institutional flows driving this',
    price: 38.94, changePercent: 1.9, changeUSD: 0.73,
    agentView: 'Bitcoin ETF up 3.8% today on institutional inflow data. Your crypto proxy at 5.9% of portfolio — within thesis range.',
    analystRatings: { buy: 0, hold: 0, sell: 0, priceTarget: null, upside: null },
    earnings: [],
    keyStats: { marketCap: '$27.8B AUM', volume24h: '31.2M', weekHigh52: '$59.30', weekLow52: '$24.12' },
    about: { sector: 'Finance · Cryptocurrency ETF', description: 'iShares Bitcoin Trust ETF provides direct exposure to Bitcoin via regulated exchange-traded shares. It is the largest spot Bitcoin ETF by AUM, holding Bitcoin in custody at Coinbase.' },
    news: [
      { source: 'CoinDesk', headline: 'Institutional Bitcoin ETF inflows hit $800M in a single session', time: '3h ago' },
      { source: 'Bloomberg', headline: 'BlackRock IBIT surpasses $27B AUM milestone ahead of schedule', time: '1d ago' },
    ],
  },
}

const SPARKLINE = {
  NVDA: [45,48,46,52,55,50,58,60,56,62,65,68,70,67,72,76,78,80,85,90],
  MSFT: [58,62,60,64,63,67,70,68,72,74,71,76,78,75,80,82,79,84,86,88],
  AMD:  [35,38,42,40,45,48,44,50,53,49,55,58,54,60,62,58,65,68,64,70],
  AAPL: [50,52,51,54,55,53,57,59,56,61,62,59,64,66,63,67,69,66,70,72],
  VTI:  [55,57,56,59,60,58,62,64,61,65,67,64,68,70,67,71,73,70,74,76],
  IBIT: [40,45,42,50,55,52,58,62,58,65,68,64,70,74,70,76,80,75,82,85],
}

const HELD_POSITIONS = {
  NVDA: { currentValue: 6334, gainPct: '+56.0%', gainUSD: '+$2,272', costBasis: 312.40, portfolioPct: 22.0 },
  MSFT: { currentValue: 5062, gainPct: '+11.0%', gainUSD: '+$513',   costBasis: 380.10, portfolioPct: 17.6 },
  AMD:  { currentValue: 3390, gainPct: '+25.4%', gainUSD: '+$682',   costBasis: 142.30, portfolioPct: 11.8 },
  AAPL: { currentValue: 2790, gainPct: '+9.9%',  gainUSD: '+$252',   costBasis: 195.20, portfolioPct: 9.7  },
  VTI:  { currentValue: 2285, gainPct: '+6.2%',  gainUSD: '+$139',   costBasis: 218.40, portfolioPct: 8.1  },
  IBIT: { currentValue: 1713, gainPct: '+13.4%', gainUSD: '+$203',   costBasis: 34.20,  portfolioPct: 5.9  },
}

const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24',
  AAPL: '#555555', VTI: '#cc0000', IBIT: '#f7931a',
}

const CLEARBIT_DOMAINS = {
  NVDA:  'nvidia.com',
  MSFT:  'microsoft.com',
  AMD:   'amd.com',
  AAPL:  'apple.com',
  VTI:   'vanguard.com',
  IBIT:  'blackrock.com',
  PLTR:  'palantir.com',
  LMT:   'lockheedmartin.com',
  RTX:   'rtx.com',
  COIN:  'coinbase.com',
  AMZN:  'amazon.com',
  GOOGL: 'google.com',
  META:  'meta.com',
  TSLA:  'tesla.com',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const MARKET_STATUS = {
  state: 'after_hours',
  afterHoursChange: -0.80,
  afterHoursChangeUSD: -3.90,
}

function TickerLogo({ ticker, size = 40, radius = 10 }) {
  const [failed, setFailed] = useState(false)
  const domain = CLEARBIT_DOMAINS[ticker]
  const bg = BADGE_COLORS[ticker] || '#2A2A2A'
  const fullBleed = FULL_BLEED.has(ticker)
  const padded    = PADDED.has(ticker)
  const inverted  = INVERTED.has(ticker)
  const containerBg = fullBleed ? 'transparent' : '#FFFFFF'
  const imgSize     = fullBleed ? '100%' : padded ? '88%' : '75%'
  const imgFit      = fullBleed ? 'cover' : 'contain'
  const imgFilter   = inverted ? 'invert(1)' : undefined

  if (!domain || failed) {
    return (
      <div style={{
        width: size, height: size, borderRadius: radius,
        background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: size * 0.22, fontWeight: 700, color: '#FFFFFF' }}>
          {ticker.slice(0, 4)}
        </span>
      </div>
    )
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: radius,
      background: containerBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, overflow: 'hidden',
    }}>
      <img
        src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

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

function Sparkline({ ticker, costBasis, currentPrice }) {
  const pts = SPARKLINE[ticker] || SPARKLINE.NVDA
  const W = 320, H = 110
  const min = Math.min(...pts), max = Math.max(...pts), range = max - min || 1
  const coords = pts.map((v, i) => [
    (i / (pts.length - 1)) * W,
    H - ((v - min) / range) * (H - 20) - 10,
  ])
  const pathD = smoothPath(coords)
  const fillD = `${pathD} L${W},${H} L0,${H}Z`
  const gradId = `sg_${ticker}`

  const lastVal = pts[pts.length - 1]
  const chartMaxPrice = currentPrice
  const chartMinPrice = currentPrice * (Math.min(...pts) / lastVal)
  const cbNorm = costBasis != null
    ? Math.max(0, Math.min(1, (costBasis - chartMinPrice) / (chartMaxPrice - chartMinPrice)))
    : null
  const cbY = cbNorm != null ? H - cbNorm * (H - 20) - 10 : null

  return (
    <div style={{ position: 'relative' }}>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6500FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6500FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillD} fill={`url(#${gradId})`} />
        <path d={pathD} fill="none" stroke="#6500FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {cbY != null && (
          <line x1="0" y1={cbY.toFixed(1)} x2={W} y2={cbY.toFixed(1)}
            stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="4 3" />
        )}
        <circle cx={coords[coords.length - 1][0]} cy={coords[coords.length - 1][1]} r="3.5" fill="#6500FF" />
      </svg>
      {cbY != null && costBasis != null && (
        <div style={{
          position: 'absolute',
          top: `calc(${(cbY / H * 100).toFixed(1)}% - 9px)`,
          left: 8,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.16)',
          borderRadius: 9, padding: '1px 8px',
          fontSize: 10, fontWeight: 700,
          fontFamily: 'var(--font)',
          color: '#D1D5DB',
          whiteSpace: 'nowrap', pointerEvents: 'none', lineHeight: '16px',
        }}>
          ${costBasis.toFixed(2)}
        </div>
      )}
    </div>
  )
}

// One consistent thumbnail per asset screen — all articles on the same screen share the same design
const TICKER_THUMBNAIL = {
  NVDA: AITechThumbnail,
  MSFT: EarningsThumbnail,
  AMD:  DefenceThumbnail,
  AAPL: MarketThumbnail,
  VTI:  MarketThumbnail,
  IBIT: CryptoThumbnail,
}

function getNewsThumbnail(ticker) {
  const T = TICKER_THUMBNAIL[ticker] || AITechThumbnail
  return <T />
}

export default function AssetDetailScreen({ ticker, onBack, onAddToBasket, onTrade }) {
  const [range, setRange] = useState('1M')
  const [watchlisted, setWatchlisted] = useState(false)
  const [basketSheet, setBasketSheet] = useState(null) // null | 'prompt' | 'confirmed'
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
      setBasketSheet(null)
      setDragY(0)
    } else {
      setDragY(0) // snap back
    }
    dragStart.current = null
  }

  const data = MOCK[ticker] || MOCK.NVDA
  const pos  = HELD_POSITIONS[ticker] || null
  const up   = data.changePercent >= 0
  const changeColor = up ? '#00C896' : '#FF4D4D'
  const RANGES = ['1D', '1W', '1M', '6M', '1Y', 'All']
  const consecutiveBeats = data.earnings?.filter(e => e.result === 'beat').length || 0
  const ahUp = MARKET_STATUS.afterHoursChange >= 0

  return (
    <div style={s.screen}>

      {/* Sticky header */}
      <div style={s.header}>
        <button style={s.backBtn} onClick={onBack}>
          <svg width="10" height="17" viewBox="0 0 10 17" fill="none">
            <path d="M9 1L1.5 8.5L9 16" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div style={s.headerCentre}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={s.headerTicker}>{ticker}</span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB' }}>· {data.fullName}</span>
          </div>
        </div>
        <button style={s.starBtn} onClick={() => setWatchlisted(v => !v)}>
          <svg width="20" height="20" viewBox="0 0 24 24"
            fill={watchlisted ? '#6500FF' : 'none'}
            stroke={watchlisted ? '#6500FF' : '#D1D5DB'}
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        </button>
      </div>

      <div style={{ ...s.content, overflow: basketSheet ? 'hidden' : undefined, pointerEvents: basketSheet ? 'none' : undefined }}>
        <div style={{ padding: '0 16px 120px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* 1. PRICE BLOCK */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
              <span style={{
                fontFamily: 'var(--font-headline)', fontSize: 34, fontWeight: 700,
                color: '#FFFFFF', letterSpacing: '-1px', lineHeight: 1,
              }}>
                ${data.price.toFixed(2)}
              </span>
              {MARKET_STATUS.state === 'after_hours' && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#6500FF" style={{ marginBottom: 2, flexShrink: 0 }}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              )}
              {MARKET_STATUS.state === 'pre_market' && (
                <span style={{ fontSize: 13, lineHeight: 1, marginBottom: 2 }}>🌅</span>
              )}
              {MARKET_STATUS.state === 'live' && (
                <span style={{
                  fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
                  color: '#6500FF', letterSpacing: '0.08em',
                }}>LIVE</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: changeColor }}>
                {up ? '+' : ''}{data.changePercent.toFixed(2)}%
              </span>
              <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: changeColor }}>
                {up ? '+' : ''}${data.changeUSD.toFixed(2)}
              </span>
              <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>
                Regular session
              </span>
            </div>

            {MARKET_STATUS.state === 'after_hours' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: ahUp ? '#00C896' : '#FF4D4D' }}>
                  {ahUp ? '+' : ''}{MARKET_STATUS.afterHoursChange.toFixed(2)}%
                </span>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: ahUp ? '#00C896' : '#FF4D4D' }}>
                  {ahUp ? '+' : ''}${Math.abs(MARKET_STATUS.afterHoursChangeUSD).toFixed(2)}
                </span>
                <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>
                  After hours
                </span>
              </div>
            )}

            {MARKET_STATUS.state === 'pre_market' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: ahUp ? '#00C896' : '#FF4D4D' }}>
                  {ahUp ? '+' : ''}{MARKET_STATUS.afterHoursChange.toFixed(2)}%
                </span>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: ahUp ? '#00C896' : '#FF4D4D' }}>
                  {ahUp ? '+' : ''}${Math.abs(MARKET_STATUS.afterHoursChangeUSD).toFixed(2)}
                </span>
                <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>
                  Pre-market
                </span>
              </div>
            )}
          </div>

          {/* 2. YOUR POSITION */}
          {pos && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px',
              background: '#111118',
              borderRadius: 12,
              borderLeft: '3px solid #6500FF',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              borderRight: '1px solid rgba(255,255,255,0.05)',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}>
              <TickerLogo ticker={ticker} size={36} radius={10} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 2 }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{ticker}</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>· {data.fullName}</span>
                </div>
                <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#00C896' }}>
                  {pos.gainUSD} · {pos.gainPct}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, flexShrink: 0 }}>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>
                  ${pos.currentValue.toLocaleString()}
                </span>
                <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>
                  {pos.portfolioPct}%
                </span>
              </div>
            </div>
          )}

          {/* 3. CHART */}
          <div style={{ padding: '4px 0 0' }}>
            <Sparkline
              ticker={ticker}
              costBasis={pos?.costBasis ?? null}
              currentPrice={data.price}
            />
            <div style={{
              display: 'flex', margin: '12px 0 0',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 999, padding: 3,
            }}>
              {RANGES.map(r => (
                <button key={r} onClick={() => setRange(r)} style={{
                  flex: 1, fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600,
                  color: range === r ? '#FFFFFF' : '#D1D5DB',
                  background: range === r ? '#6500FF' : 'transparent',
                  border: 'none', borderRadius: 999, padding: '5px 0', cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s',
                }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* 4. WHY IT'S MOVING */}
          <div style={{
            background: 'rgba(101,0,255,0.06)',
            borderLeft: '3px solid #6500FF',
            borderRadius: '0 12px 12px 0',
            padding: '14px 16px',
          }}>
            <span style={{
              fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
              color: '#6500FF', letterSpacing: '0.08em', textTransform: 'uppercase',
              display: 'block', marginBottom: 8,
            }}>
              {data.cardHeadline}
            </span>
            <p style={{
              fontFamily: 'var(--font)', fontSize: 14, fontWeight: 400,
              color: '#E5E7EB', lineHeight: 1.55, margin: 0,
            }}>
              {data.agentView}
            </p>
          </div>

          {/* 5. ANALYST RATING */}
          {data.analystRatings?.priceTarget && (
            <div>
              <p style={s.sectionLabel}>Analyst Rating</p>
              <div style={s.analystCard}>
                <div style={s.analystBar}>
                  <div style={{ width: `${data.analystRatings.buy}%`, background: '#6500FF', borderRadius: '2px 0 0 2px' }} />
                  <div style={{ width: `${data.analystRatings.hold}%`, background: 'rgba(255,255,255,0.12)' }} />
                  <div style={{ width: `${data.analystRatings.sell}%`, background: 'rgba(255,255,255,0.05)', borderRadius: '0 2px 2px 0' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#FFFFFF', fontWeight: 600 }}>Buy {data.analystRatings.buy}%</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', fontWeight: 500 }}>Hold {data.analystRatings.hold}%</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', fontWeight: 500 }}>Sell {data.analystRatings.sell}%</span>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB' }}>Price target (1Y)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>${data.analystRatings.priceTarget}</span>
                    <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color: '#00C896' }}>+{data.analystRatings.upside}% upside</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. EARNINGS HISTORY */}
          {data.earnings?.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <p style={s.sectionLabel}>Earnings History</p>
                {consecutiveBeats >= 3 && (
                  <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#6500FF' }}>
                    {consecutiveBeats} consecutive beats
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: 16 }}>
                {data.earnings.map(e => {
                  const isBeat = e.result === 'beat'
                  const isMiss = e.result === 'miss'
                  const isUpcoming = e.result === 'upcoming'
                  return (
                    <div key={e.quarter} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{
                        width: 12, height: 12, borderRadius: '50%',
                        background: isBeat ? '#6500FF' : 'transparent',
                        border: isMiss ? '1.5px solid rgba(255,255,255,0.7)' : isUpcoming ? '1.5px solid rgba(255,255,255,0.2)' : 'none',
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
          )}

          {/* 7. KEY STATS */}
          <div>
            <p style={s.sectionLabel}>Key Stats</p>
            <div style={{ background: '#111118', borderRadius: 14, overflow: 'hidden' }}>
              {[
                { label: 'Market cap',   value: data.keyStats.marketCap },
                { label: 'Volume (24h)', value: data.keyStats.volume24h },
                { label: '52-week high', value: data.keyStats.weekHigh52 },
                { label: '52-week low',  value: data.keyStats.weekLow52 },
              ].map((stat, i, arr) => (
                <div key={stat.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 16px',
                  borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                }}>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB' }}>{stat.label}</span>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 8. ABOUT */}
          <div>
            <p style={s.sectionLabel}>About</p>
            <div style={{ background: '#111118', borderRadius: 14, padding: 16 }}>
              <span style={s.sectorPill}>{data.about.sector}</span>
              <p style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#E5E7EB', lineHeight: 1.6, margin: 0 }}>
                {data.about.description}
              </p>
            </div>
          </div>

          {/* 9. RECENT COVERAGE */}
          <div>
            <p style={s.sectionLabel}>Recent Coverage</p>
            <div style={{ background: '#111118', borderRadius: 14, overflow: 'hidden' }}>
              {data.news.map((item, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                  padding: '12px 14px',
                  borderBottom: i < data.news.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                }}>
                  <div style={{ width: 52, height: 52, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                    {getNewsThumbnail(ticker)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                      <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.source}</span>
                      <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#D1D5DB' }}>· {item.time}</span>
                    </div>
                    <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: '#E5E7EB', margin: 0, lineHeight: 1.45 }}>{item.headline}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Fixed CTA bar */}
      <div style={s.ctaRow}>
        {pos ? (
          <>
            <button style={s.ctaOutline} onClick={() => setBasketSheet('prompt')}>Add to basket</button>
            <button style={s.ctaFill} onClick={onTrade}>Trade</button>
          </>
        ) : (
          <>
            <button style={s.ctaOutline} onClick={() => setBasketSheet('prompt')}>Add to basket</button>
            <button style={s.ctaFill} onClick={onTrade}>Buy</button>
          </>
        )}
      </div>

      {/* Basket bottom sheet — backdrop + scroll lock */}
      {basketSheet && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }}
          onClick={() => { setBasketSheet(null); setDragY(0) }}
        />
      )}

      {/* Basket bottom sheet — inset card, draggable to dismiss */}
      {basketSheet && (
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
          {/* Handle — drag target */}
          <div
            style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.2)', margin: '0 auto 28px', cursor: 'grab' }}
          />

          {basketSheet === 'prompt' ? (
            <>
              <p style={{ fontFamily: 'var(--font)', fontSize: 17, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', margin: '0 0 8px' }}>
                Add to basket
              </p>
              <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 400, color: 'rgba(255,255,255,0.75)', textAlign: 'center', margin: '0 0 28px' }}>
                How would you like to queue {ticker}?
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  style={{ flex: 1, padding: '14px 0', borderRadius: 999, border: 'none', background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
                  onClick={() => setBasketSheet('confirmed')}
                >
                  Buy
                </button>
                <button
                  style={{ flex: 1, padding: '14px 0', borderRadius: 999, border: '1.5px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
                  onClick={() => setBasketSheet('confirmed')}
                >
                  Sell
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" fill="#00C896" fillOpacity="0.15" stroke="#00C896" strokeWidth="1.5"/>
                  <path d="M7 12l3.5 3.5L17 8" stroke="#00C896" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#00C896' }}>Added to basket</span>
              </div>
              <p style={{ fontFamily: 'var(--font)', fontSize: 16, fontWeight: 600, color: '#FFFFFF', textAlign: 'center', margin: '0 0 28px', lineHeight: 1.5 }}>
                {data.fullName} ({ticker}) has been added to your basket.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  style={{ flex: 1, padding: '14px 0', borderRadius: 999, border: '1.5px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
                  onClick={() => { setBasketSheet(null); onAddToBasket && onAddToBasket() }}
                >
                  Go to basket
                </button>
                <button
                  style={{ flex: 1, padding: '14px 0', borderRadius: 999, border: 'none', background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF', cursor: 'pointer' }}
                  onClick={() => setBasketSheet(null)}
                >
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      )}

    </div>
  )
}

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
    padding: '4px 8px 4px 0', display: 'flex', alignItems: 'center',
  },
  headerCentre: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
  },
  headerTicker: {
    fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  headerPrice: {
    fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB',
  },
  starBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '4px 0 4px 8px', display: 'flex', alignItems: 'center',
  },
  content: { flex: 1, paddingTop: 20 },
  sectionLabel: {
    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
    color: '#6500FF', letterSpacing: '0.1em', textTransform: 'uppercase',
    margin: '0 0 10px',
  },
  analystCard: {
    background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 16,
  },
  analystBar: {
    display: 'flex', height: 4, borderRadius: 2,
    overflow: 'hidden', marginBottom: 10,
  },
  sectorPill: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600,
    color: '#6500FF', background: 'rgba(101,0,255,0.12)',
    border: '1px solid rgba(101,0,255,0.4)',
    borderRadius: 999, padding: '3px 10px',
    display: 'inline-block', marginBottom: 10,
  },
  ctaRow: {
    position: 'fixed', bottom: 86, left: 0, right: 0,
    background: 'rgba(10,10,10,0.95)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    display: 'flex', gap: 10, padding: '10px 16px 12px', zIndex: 18,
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
