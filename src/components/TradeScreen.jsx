import { useState, useRef, useEffect, useCallback } from 'react'
import mockState from '../data/mockState'
import { usePrices } from '../context/PriceContext'
import { usePortfolio } from '../context/PortfolioContext'


const { holdings, watchlist } = mockState

// ─── Ticker logo (TradingView CDN) ───────────────────────────────────────────

const CLEARBIT_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  AAPL: 'apple.com',  IBIT: 'blackrock.com',  VTI:  'vanguard.com',
  PLTR: 'palantir.com',
}

const BADGE_COLORS = {
  NVDA: '#76b900',
  MSFT: '#00a4ef',
  AMD:  '#ed1c24',
  AAPL: '#555555',
  IBIT: '#f7931a',
  VTI:  '#cc0000',
  PLTR: '#6B21A8',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

function TickerLogo({ ticker }) {
  const [failed, setFailed] = useState(false)
  const domain = CLEARBIT_DOMAINS[ticker]
  const bg     = BADGE_COLORS[ticker] || '#2A2A2A'
  const fullBleed = FULL_BLEED.has(ticker)
  const padded    = PADDED.has(ticker)
  const inverted  = INVERTED.has(ticker)
  const containerBg = fullBleed ? 'transparent' : '#FFFFFF'
  const imgSize     = fullBleed ? '100%' : padded ? '88%' : '75%'
  const imgFit      = fullBleed ? 'cover' : 'contain'
  const imgFilter   = inverted ? 'invert(1)' : undefined

  if (!domain || failed) {
    return (
      <div style={{ width: 32, height: 32, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#FFFFFF' }}>
          {ticker.length <= 4 ? ticker : ticker.slice(0, 3)}
        </span>
      </div>
    )
  }

  return (
    <div style={{ width: 32, height: 32, borderRadius: 10, background: containerBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
      <img
        src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

const RADIUS   = 134
const STROKE   = 11
const CENTER   = RADIUS + STROKE + 24
const SVG_SIZE = CENTER * 2

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M15 19L8 12L15 5" stroke="#FFFFFF" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LightningBolt({ size = 14 }) {
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 12 16" fill="none">
      <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#6500FF" stroke="#6500FF"
        strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Arc path ─────────────────────────────────────────────────────────────────

function buildArcPath(cx, cy, r, fraction, clockwise) {
  if (fraction <= 0) return ''
  const f = Math.min(fraction, 0.9999)
  const startAngle = -Math.PI / 2
  const sweep      = f * 2 * Math.PI * (clockwise ? 1 : -1)
  const endAngle   = startAngle + sweep
  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const x2 = cx + r * Math.cos(endAngle)
  const y2 = cy + r * Math.sin(endAngle)
  const largeArc  = f > 0.5 ? 1 : 0
  const sweepFlag = clockwise ? 1 : 0
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} ${sweepFlag} ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

// ─── Circular Dial ────────────────────────────────────────────────────────────

function CircularDial({ availableCash, heldValue, currentPrice, totalPortfolio, currentHeldPct, onAmountChange, presetFraction, isRealtime }) {
  const svgRef    = useRef(null)
  const dragging  = useRef(false)
  const lastAngle = useRef(null)
  const rawDeg    = useRef(0)
  const hasMoved  = useRef(false)
  const [degrees, setDegrees] = useState(0)

  useEffect(() => {
    if (presetFraction === null) return
    const deg = Math.max(-360, Math.min(360, presetFraction * 360))
    rawDeg.current = deg
    setDegrees(deg)
    const base = deg >= 0 ? availableCash : heldValue
    const frac = Math.min(Math.abs(deg) / 360, 1)
    onAmountChange?.(base * frac * (deg >= 0 ? 1 : -1))
  }, [presetFraction]) // eslint-disable-line

  const isBuying       = degrees >= 0
  const base           = isBuying ? availableCash : heldValue
  const fraction       = Math.min(Math.abs(degrees) / 360, 1)
  const proposedUSD    = base * fraction
  const proposedShares = currentPrice > 0 ? proposedUSD / currentPrice : 0
  const newHeldValue   = isBuying ? heldValue + proposedUSD : heldValue - proposedUSD
  const newPortfolio   = isBuying ? totalPortfolio + proposedUSD : totalPortfolio
  const newPct         = newPortfolio > 0 ? (newHeldValue / newPortfolio) * 100 : 0
  const deltaPct       = newPct - currentHeldPct

  const handleRad = ((degrees - 90) * Math.PI) / 180
  const hx = CENTER + RADIUS * Math.cos(handleRad)
  const hy = CENTER + RADIUS * Math.sin(handleRad)
  const arcPath = buildArcPath(CENTER, CENTER, RADIUS, fraction, isBuying)

  function getAngle(cx, cy, x, y) {
    return Math.atan2(y - cy, x - cx) * (180 / Math.PI)
  }
  function coords(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY }
    return { x: e.clientX, y: e.clientY }
  }

  const onStart = useCallback((e) => {
    e.preventDefault()
    dragging.current = true
    hasMoved.current = false
    const rect = svgRef.current.getBoundingClientRect()
    const { x, y } = coords(e)
    lastAngle.current = getAngle(rect.left + SVG_SIZE / 2, rect.top + SVG_SIZE / 2, x, y)
  }, [])

  const onMove = useCallback((e) => {
    if (!dragging.current) return
    e.preventDefault()
    const rect = svgRef.current.getBoundingClientRect()
    const { x, y } = coords(e)
    const angle = getAngle(rect.left + SVG_SIZE / 2, rect.top + SVG_SIZE / 2, x, y)
    let delta = angle - lastAngle.current
    if (delta > 180)  delta -= 360
    if (delta < -180) delta += 360
    lastAngle.current = angle
    const next = Math.max(-360, Math.min(360, rawDeg.current + delta))
    if (Math.abs(delta) > 0.5) hasMoved.current = true
    rawDeg.current = next
    setDegrees(next)
    const b    = next >= 0 ? availableCash : heldValue
    const frac = Math.min(Math.abs(next) / 360, 1)
    onAmountChange?.(b * frac * (next >= 0 ? 1 : -1))
  }, [availableCash, heldValue, onAmountChange])

  const onEnd = useCallback(() => { dragging.current = false }, [])

  useEffect(() => {
    window.addEventListener('mousemove', onMove, { passive: false })
    window.addEventListener('mouseup',   onEnd)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend',  onEnd)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup',   onEnd)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend',  onEnd)
    }
  }, [onMove, onEnd])

  const showInfo = Math.abs(degrees) > 2

  return (
    <div style={{ position: 'relative', width: SVG_SIZE, height: SVG_SIZE, userSelect: 'none' }}>
      <svg
        ref={svgRef}
        width={SVG_SIZE} height={SVG_SIZE}
        style={{ display: 'block', touchAction: 'none', overflow: 'visible' }}
        onMouseDown={onStart}
        onTouchStart={onStart}
      >
        {/* Tick marks */}
        {Array.from({ length: 60 }).map((_, i) => {
          const a    = (i / 60) * 2 * Math.PI - Math.PI / 2
          const isMaj = i % 5 === 0
          const r1   = RADIUS - (isMaj ? 12 : 7)
          return (
            <line key={i}
              x1={CENTER + r1 * Math.cos(a)}           y1={CENTER + r1 * Math.sin(a)}
              x2={CENTER + (RADIUS - 2) * Math.cos(a)} y2={CENTER + (RADIUS - 2) * Math.sin(a)}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth={isMaj ? 1.5 : 0.75}
            />
          )
        })}

        {/* Track */}
        <circle cx={CENTER} cy={CENTER} r={RADIUS}
          fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={STROKE} />

        {/* Arc */}
        {showInfo && arcPath && (
          <path d={arcPath} fill="none" stroke="#6500FF"
            strokeWidth={STROKE} strokeLinecap="round" />
        )}

        {/* Handle glow */}
        <circle cx={hx} cy={hy} r={26} fill="rgba(101,0,255,0.12)" />
        {/* Handle */}
        <circle cx={hx} cy={hy} r={14}
          fill="#6500FF" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5}
          style={{ cursor: 'grab', filter: 'drop-shadow(0 2px 14px rgba(101,0,255,0.9))' }}
        />
        <circle cx={hx} cy={hy} r={4.5} fill="rgba(255,255,255,0.9)" />

        {/* Invisible reset tap target at 12 o'clock */}
        <circle
          cx={CENTER} cy={CENTER - RADIUS} r={22}
          fill="transparent"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            if (hasMoved.current) return
            e.stopPropagation()
            rawDeg.current = 0
            setDegrees(0)
            onAmountChange?.(0)
          }}
        />
      </svg>

      {/* Centre content */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none', gap: 5,
      }}>
        {!showInfo ? (
          <span style={{
            fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600,
            color: 'rgba(255,255,255,0.75)',
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            Slide to Trade
          </span>
        ) : (
          <>
            {isRealtime && (
              <svg width="11" height="15" viewBox="0 0 12 16" fill="none" style={{ marginBottom: 2 }}>
                <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#6500FF" stroke="#6500FF" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <div style={{
              fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700,
              color: '#FFFFFF', letterSpacing: '0.08em', textTransform: 'uppercase',
              background: 'rgba(101,0,255,0.35)',
              border: '1px solid rgba(101,0,255,0.6)',
              borderRadius: 999, padding: '3px 10px',
            }}>
              {isBuying ? '→ Buying' : '← Selling'}
            </div>
            <span style={{
              fontFamily: 'var(--font-headline)', fontSize: 38, fontWeight: 700,
              color: '#FFFFFF', letterSpacing: '-1px', lineHeight: 1,
            }}>
              ${newHeldValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <span style={{
              fontFamily: 'var(--font)', fontSize: 14, fontWeight: 600,
              color: isBuying ? '#00C896' : '#FF3B30',
            }}>
              {isBuying ? '+' : '-'}${proposedUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: 'var(--font)', fontSize: 17, fontWeight: 600, color: '#FFFFFF' }}>
                {newPct.toFixed(1)}%
              </span>
              {currentHeldPct > 0 && (
                <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 600, color: deltaPct >= 0 ? '#00C896' : '#FF3B30' }}>
                  {deltaPct >= 0 ? '+' : ''}{deltaPct.toFixed(1)}%
                </span>
              )}
            </div>
            {/* Cash remaining */}
            <div style={{ height: 4 }} />
            <span style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Cash Remaining</span>
            <span style={{ fontFamily: 'var(--font-headline)', fontSize: 18, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px', lineHeight: 1 }}>
              ${(isBuying ? availableCash - proposedUSD : availableCash + proposedUSD).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

// ─── TradeScreen ──────────────────────────────────────────────────────────────

export default function TradeScreen({ insight, onBack, onReview }) {
  const { prices } = usePrices()
  const { cash }   = usePortfolio()

  const [mode,                setMode]               = useState('schedule')
  const [tradeAmount,         setTradeAmount]        = useState(0)
  const [presetFraction,      setPresetFraction]     = useState(null)
  const [showRealtimeConfirm, setShowRealtimeConfirm] = useState(false)

  const holding    = holdings.find(h => h.ticker === insight.ticker)
  const watchEntry = !holding ? watchlist.find(w => w.ticker === insight.ticker) : null
  const asset      = holding || watchEntry

  const currentPrice   = prices[insight.ticker] ?? asset?.current_price ?? 0
  const availableCash  = cash
  const heldValue      = holding ? (holding.shares * currentPrice) : 0
  const heldGainPct    = holding ? ((currentPrice - holding.avg_cost) / holding.avg_cost * 100) : null
  const currentHeldPct = holding ? holding.weight_pct : 0
  const totalPortfolio = mockState.portfolio.total_value_usd

  const absAmount  = Math.abs(tradeAmount)
  const isBuying   = tradeAmount >= 0
  const canReview  = absAmount > 1
  const isRealtime = mode === 'realtime'

  // ── Proposed card display values (update live as dial moves) ──────────────
  const proposedShares = currentPrice > 0 ? absAmount / currentPrice : 0

  const dispValue = holding
    ? (canReview
        ? (isBuying ? heldValue + absAmount : Math.max(0, heldValue - absAmount))
        : heldValue)
    : availableCash

  const dispWeight = (() => {
    if (!holding || !canReview) return currentHeldPct
    const v = isBuying ? heldValue + absAmount : Math.max(0, heldValue - absAmount)
    const p = isBuying ? totalPortfolio + absAmount : totalPortfolio
    return p > 0 ? (v / p) * 100 : 0
  })()

  const baseGainUSD = holding ? holding.shares * (currentPrice - holding.avg_cost) : 0
  const dispGainUSD = holding
    ? (canReview
        ? (isBuying
            ? baseGainUSD
            : (holding.shares - proposedShares) * (currentPrice - holding.avg_cost))
        : baseGainUSD)
    : null

  const dispGainPct = holding && dispGainUSD !== null
    ? (canReview && isBuying
        ? (dispGainUSD / (holding.shares * holding.avg_cost + absAmount)) * 100
        : heldGainPct)
    : heldGainPct

  const dispCash = canReview
    ? (isBuying ? availableCash - absAmount : availableCash + absAmount)
    : availableCash

  return (
    <div style={s.screen}>

      {/* ── Header ── */}
      <div style={s.header}>
        <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
        <div style={s.headerCentre}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={s.headerTicker}>{insight.ticker}</span>
          </div>
          <span style={s.headerPrice}>
            ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            {holding && (
              <span style={{ color: holding.pct_change_today >= 0 ? '#00C896' : '#FF3B30' }}>
                {' · '}{holding.pct_change_today >= 0 ? '+' : ''}{holding.pct_change_today.toFixed(1)}% today
              </span>
            )}
          </span>
          {holding && (() => {
            const gainUSD  = holding.shares * (currentPrice - holding.avg_cost)
            const gainSign = heldGainPct >= 0 ? '+' : ''
            return (
              <span style={s.headerGain}>
                {gainSign}${Math.abs(gainUSD).toLocaleString('en-US', { maximumFractionDigits: 0 })} · {gainSign}{heldGainPct.toFixed(1)}% all time
              </span>
            )
          })()}
        </div>
        <div style={{ width: 40 }} />
      </div>

      {/* ── Toggle ── */}
      <div style={s.toggleWrap}>
        <div style={s.toggleTrack}>
          <button style={{ ...s.toggleBtn, ...(mode === 'schedule' ? s.toggleActive : {}) }}
            onClick={() => setMode('schedule')}>
            Schedule
          </button>
          <button style={{ ...s.toggleBtn, ...(mode === 'realtime' ? s.toggleActive : {}) }}
            onClick={() => { if (!isRealtime) setShowRealtimeConfirm(true) }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="8" height="11" viewBox="0 0 12 16" fill="none" style={{ visibility: isRealtime ? 'visible' : 'hidden' }}>
                <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#6500FF" stroke="#6500FF" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Real-time
            </span>
          </button>
        </div>
      </div>

      {/* ── Agent observation card ── */}
      {insight.context ? (
        <div style={s.agentCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span style={s.agentDot} />
            <span style={s.agentLabel}>Agent Observation</span>
          </div>
          <p style={s.agentText}>
            {insight.context}
          </p>
        </div>
      ) : null}


      {/* ── Dial ── */}
      <div style={s.dialWrap}>
        <CircularDial
          availableCash={availableCash}
          heldValue={heldValue}
          currentPrice={currentPrice}
          totalPortfolio={totalPortfolio}
          currentHeldPct={currentHeldPct}
          onAmountChange={setTradeAmount}
          presetFraction={presetFraction}
          isRealtime={isRealtime}
        />
      </div>

      {/* ── Real-time notice ── */}
      {isRealtime && (
        <div style={s.realtimeRow}>
          <LightningBolt size={11} />
          <span style={s.realtimeText}>Executes immediately · 24/5 active</span>
        </div>
      )}

      {/* ── Real-time confirm bottom sheet ── */}
      {showRealtimeConfirm && (
        <>
          {/* Backdrop */}
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }}
            onClick={() => setShowRealtimeConfirm(false)}
          />
          {/* Sheet */}
          <div style={s.sheet}>
            {/* Handle */}
            <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.2)', margin: '0 auto 20px' }} />
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={s.sheetBolt}>
                <svg width="18" height="24" viewBox="0 0 12 16" fill="none">
                  <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#6500FF" stroke="#6500FF" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            <p style={s.sheetTitle}>You're trading in real time.</p>
            <p style={s.sheetSub}>Orders will execute immediately.</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button style={s.sheetCancel} onClick={() => setShowRealtimeConfirm(false)}>
                Cancel
              </button>
              <button style={s.sheetContinue} onClick={() => { setMode('realtime'); setShowRealtimeConfirm(false) }}>
                Continue
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Footer — floating pill ── */}
      <div style={s.footer}>
        <button
          style={{ ...s.cta, ...(!canReview ? s.ctaDisabled : {}) }}
          disabled={!canReview}
          onClick={() => onReview(tradeAmount, mode)}
        >
          {canReview
            ? `Review · ${isBuying ? 'Buy' : 'Sell'} ${insight.ticker}`
            : 'Drag dial to set position'}
        </button>
      </div>

    </div>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = {
  screen: {
    display: 'flex', flexDirection: 'column',
    height: '100vh', background: '#0A0A0A',
    overflow: 'hidden',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '72px 16px 0', flexShrink: 0,
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: 8, display: 'flex', alignItems: 'center',
    justifyContent: 'center', width: 40, height: 40,
  },
  headerCentre: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
  },
  headerTicker: {
    fontFamily: 'var(--font-headline)', fontSize: 20, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  headerPrice: {
    fontFamily: 'var(--font)', fontSize: 15, color: '#D1D5DB', fontWeight: 500,
  },
  headerGain: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#00C896',
  },
  toggleWrap: {
    padding: '14px 16px 0', flexShrink: 0,
  },
  toggleTrack: {
    display: 'flex', background: 'rgba(255,255,255,0.06)',
    borderRadius: 10, padding: 3,
  },
  toggleBtn: {
    flex: 1, fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600,
    color: '#D1D5DB', background: 'none', border: 'none',
    borderRadius: 8, padding: '7px 0', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.15s ease',
  },
  toggleActive: {
    background: '#1C1C1E', color: '#FFFFFF',
    boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
  },

  // Agent observation card
  agentCard: {
    margin: '20px 16px 0',
    background: '#161616',
    borderLeft: '3px solid #5500FF',
    borderRadius: 12,
    padding: '12px 14px',
    flexShrink: 0,
    boxShadow: '0 2px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  agentDot: {
    width: 7, height: 7, borderRadius: '50%',
    background: '#5500FF', flexShrink: 0, display: 'block',
  },
  agentLabel: {
    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
    color: '#6500FF', letterSpacing: '0.1em', textTransform: 'uppercase',
  },
  agentText: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 400,
    color: 'rgba(255,255,255,0.65)', lineHeight: 1.5, margin: 0,
  },

  dialWrap: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    flex: 1, minHeight: 0, paddingBottom: 320,
  },
  realtimeRow: {
    position: 'fixed',
    bottom: 119, left: 0, right: 0,
    display: 'flex', alignItems: 'center', gap: 5,
    justifyContent: 'center', pointerEvents: 'none',
  },
  realtimeText: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#6500FF',
  },
  sheet: {
    position: 'fixed',
    bottom: 66, left: 12, right: 12,
    background: 'linear-gradient(160deg, #1C0F3F 0%, #110A2A 60%, #0D0D1A 100%)',
    borderRadius: 24,
    padding: '24px 20px 16px',
    zIndex: 50,
    boxShadow: '0 -4px 60px rgba(101,0,255,0.25), 0 0 0 1px rgba(101,0,255,0.15)',
  },
  sheetBolt: {
    width: 52, height: 52, borderRadius: '50%',
    background: 'rgba(101,0,255,0.18)',
    border: '1px solid rgba(101,0,255,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  sheetTitle: {
    fontFamily: 'var(--font)', fontSize: 17, fontWeight: 700,
    color: '#FFFFFF', textAlign: 'center', margin: '0 0 6px',
  },
  sheetSub: {
    fontFamily: 'var(--font)', fontSize: 14, fontWeight: 400,
    color: 'rgba(255,255,255,0.55)', textAlign: 'center', margin: 0,
  },
  sheetCancel: {
    flex: 1, padding: '15px 0',
    background: 'transparent',
    border: '1.5px solid #6600FF',
    borderRadius: 999, cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600,
    color: '#FFFFFF',
  },
  sheetContinue: {
    flex: 1, padding: '15px 0',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    border: 'none', borderRadius: 999, cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600,
    color: '#FFFFFF',
    boxShadow: '0 4px 20px rgba(85,0,255,0.3)',
  },
  footer: {
    position: 'fixed',
    bottom: 86, left: 0, right: 0,
    padding: '0 16px',
    zIndex: 10,
  },
  cta: {
    width: '100%', padding: '15px',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    color: '#FFFFFF', fontFamily: 'var(--font)',
    fontSize: 16, fontWeight: 600, border: 'none',
    borderRadius: 999, cursor: 'pointer', letterSpacing: '0.01em',
  },
  ctaDisabled: {
    background: 'rgba(85,0,255,0.15)',
    color: 'rgba(255,255,255,0.25)', cursor: 'not-allowed',
  },
}
