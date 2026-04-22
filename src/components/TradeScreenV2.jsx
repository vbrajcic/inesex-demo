import { useState, useRef, useEffect, useCallback } from 'react'
import mockState from '../data/mockState'
import { usePrices } from '../context/PriceContext'
import { usePortfolio } from '../context/PortfolioContext'

const { holdings, watchlist } = mockState

const RADIUS   = 118
const STROKE   = 11
const CENTER   = RADIUS + STROKE + 24
const SVG_SIZE = CENTER * 2

const TV_NAMES = {
  NVDA: 'nvidia', MSFT: 'microsoft', AMD: 'amd',
  SMCI: 'super-micro-computer', IBIT: 'ishares-bitcoin-trust',
  VTI: 'vanguard-total-stock-market', AAPL: 'apple',
}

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
      <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#F59E0B" stroke="#F59E0B"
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

function CircularDial({
  availableCash, heldValue, currentPrice,
  totalPortfolio, currentHeldPct,
  heldPositionValue, allTimeGainUSD, allTimeGainPct,
  onAmountChange, presetFraction,
}) {
  const svgRef    = useRef(null)
  const dragging  = useRef(false)
  const lastAngle = useRef(null)
  const rawDeg    = useRef(0)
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
  const cashAfter      = isBuying ? availableCash - proposedUSD : availableCash + proposedUSD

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

  const isActive = Math.abs(degrees) > 2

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
              stroke="rgba(255,255,255,0.09)" strokeWidth={isMaj ? 1.5 : 0.75}
            />
          )
        })}

        {/* Track */}
        <circle cx={CENTER} cy={CENTER} r={RADIUS}
          fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={STROKE} />

        {/* Arc */}
        {isActive && arcPath && (
          <path d={arcPath} fill="none" stroke="#6500FF" strokeWidth={STROKE} strokeLinecap="round" />
        )}

        {/* Handle glow + handle */}
        <circle cx={hx} cy={hy} r={26} fill="rgba(101,0,255,0.12)" />
        <circle cx={hx} cy={hy} r={14}
          fill="#6500FF" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5}
          style={{ cursor: 'grab', filter: 'drop-shadow(0 2px 14px rgba(101,0,255,0.9))' }}
        />
        <circle cx={hx} cy={hy} r={4.5} fill="rgba(255,255,255,0.9)" />
      </svg>

      {/* Centre content */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none', gap: 0,
      }}>
        {!isActive ? (
          /* ── IDLE STATE — position + cash ── */
          <>
            {/* Position block */}
            <span style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 5 }}>
              Position
            </span>
            <span style={{ fontFamily: 'var(--font-headline)', fontSize: 24, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.5px', lineHeight: 1 }}>
              ${heldPositionValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 3 }}>
              {currentHeldPct.toFixed(1)}% of portfolio
            </span>

            {/* Divider */}
            <div style={{ width: 60, height: 1, background: 'rgba(255,255,255,0.07)', margin: '10px 0' }} />

            {/* Cash block */}
            <span style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 5 }}>
              Cash Available
            </span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.55)' }}>
              ${availableCash.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </>
        ) : (
          /* ── ACTIVE STATE — trading readout ── */
          <>
            {/* Direction pill */}
            <div style={{
              fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700,
              color: '#FFFFFF', letterSpacing: '0.1em', textTransform: 'uppercase',
              background: 'rgba(101,0,255,0.38)', border: '1px solid rgba(101,0,255,0.65)',
              borderRadius: 999, padding: '4px 14px', marginBottom: 8,
            }}>
              {isBuying ? '→ Buying' : '← Selling'}
            </div>

            {/* Dollar amount */}
            <span style={{ fontFamily: 'var(--font-headline)', fontSize: 30, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-1px', lineHeight: 1, marginBottom: 8 }}>
              ${proposedUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>

            {/* New weight + delta */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 600, color: '#FFFFFF' }}>
                {newPct.toFixed(1)}%
              </span>
              {currentHeldPct > 0 && (
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: deltaPct >= 0 ? '#00C896' : '#FF3B30' }}>
                  {deltaPct >= 0 ? '+' : ''}{deltaPct.toFixed(1)}%
                </span>
              )}
            </div>

            {/* Divider */}
            <div style={{ width: 60, height: 1, background: 'rgba(255,255,255,0.07)', marginBottom: 8 }} />

            {/* Cash remaining */}
            <span style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
              Cash Remaining
            </span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
              ${cashAfter.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

// ─── TradeScreenV2 ────────────────────────────────────────────────────────────

export default function TradeScreenV2({ insight, onBack, onReview }) {
  const { prices } = usePrices()
  const { cash }   = usePortfolio()

  const [mode,           setMode]          = useState('schedule')
  const [tradeAmount,    setTradeAmount]   = useState(0)
  const [presetFraction, setPresetFraction] = useState(null)

  const holding    = holdings.find(h => h.ticker === insight.ticker)
  const watchEntry = !holding ? watchlist.find(w => w.ticker === insight.ticker) : null
  const asset      = holding || watchEntry

  const currentPrice      = prices[insight.ticker] ?? asset?.current_price ?? 0
  const availableCash     = cash
  const heldValue         = holding ? (holding.shares * currentPrice) : 0
  const heldPositionValue = heldValue
  const allTimeGainUSD    = holding ? (currentPrice - holding.avg_cost) * holding.shares : 0
  const allTimeGainPct    = holding ? ((currentPrice - holding.avg_cost) / holding.avg_cost * 100) : null
  const currentHeldPct    = holding ? holding.weight_pct : 0
  const totalPortfolio    = mockState.portfolio.total_value_usd
  const todayChangePct    = asset?.pct_change_today ?? 0
  const todayPos          = todayChangePct >= 0

  const absAmount  = Math.abs(tradeAmount)
  const isBuying   = tradeAmount >= 0
  const canReview  = absAmount > 1
  const isRealtime = mode === 'realtime'

  // Agent observation — first sentence
  const agentObs = insight.context
    ? insight.context.split('.').slice(0, 2).join('.') + '.'
    : null

  return (
    <div style={s.screen}>

      {/* ── Header ── */}
      <div style={s.header}>
        <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
        <div style={s.headerCentre}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={s.headerTicker}>{insight.ticker}</span>
            {isRealtime && <LightningBolt size={14} />}
          </div>
          <span style={s.headerPrice}>
            ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            {'  ·  '}
            <span style={{ color: todayPos ? '#00C896' : '#FF3B30' }}>
              {todayPos ? '+' : ''}{todayChangePct.toFixed(2)}% today
            </span>
          </span>
          {allTimeGainPct !== null && (
            <span style={s.headerAllTime}>
              {allTimeGainUSD >= 0 ? '+' : ''}${Math.abs(allTimeGainUSD).toLocaleString('en-US', { maximumFractionDigits: 0 })}
              {'  ·  '}
              {allTimeGainPct >= 0 ? '+' : ''}{allTimeGainPct.toFixed(1)}% all time
            </span>
          )}
        </div>
        <div style={{ width: 40 }} />
      </div>

      {/* ── Toggle ── */}
      <div style={s.toggleWrap}>
        <div style={s.toggleTrack}>
          <button style={{ ...s.toggleBtn, ...(mode === 'schedule' ? s.toggleActive : {}) }}
            onClick={() => setMode('schedule')}>Schedule</button>
          <button style={{ ...s.toggleBtn, ...(mode === 'realtime' ? s.toggleActive : {}) }}
            onClick={() => setMode('realtime')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {isRealtime && <LightningBolt size={11} />}Real-time
            </span>
          </button>
        </div>
      </div>

      {/* ── Agent observation — only strip, no card ── */}
      {agentObs && (
        <div style={s.agentStrip}>
          <span style={s.agentDot} />
          <span style={s.agentText}>{agentObs}</span>
        </div>
      )}

      {/* ── Dial — dominant ── */}
      <div style={s.dialWrap}>
        <CircularDial
          availableCash={availableCash}
          heldValue={heldValue}
          currentPrice={currentPrice}
          totalPortfolio={totalPortfolio}
          currentHeldPct={currentHeldPct}
          heldPositionValue={heldPositionValue}
          allTimeGainUSD={allTimeGainUSD}
          allTimeGainPct={allTimeGainPct}
          onAmountChange={setTradeAmount}
          presetFraction={presetFraction}
        />
      </div>

      {/* ── Real-time notice ── */}
      {isRealtime && (
        <div style={s.realtimeRow}>
          <LightningBolt size={11} />
          <span style={s.realtimeText}>Executes immediately · 24/5 active</span>
        </div>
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
    height: '100vh', background: '#0A0A0A', overflow: 'hidden',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '48px 16px 0', flexShrink: 0,
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: 8, display: 'flex', alignItems: 'center',
    justifyContent: 'center', width: 40, height: 40,
  },
  headerCentre: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
  },
  headerTicker: {
    fontFamily: 'var(--font-headline)', fontSize: 20, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  headerPrice: {
    fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', fontWeight: 500,
  },
  headerAllTime: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600,
    color: '#00C896',
  },
  toggleWrap: {
    padding: '10px 16px 0', flexShrink: 0,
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
  agentStrip: {
    display: 'flex', alignItems: 'flex-start', gap: 8,
    margin: '10px 16px 0',
    background: 'rgba(101,0,255,0.07)',
    borderLeft: '3px solid rgba(101,0,255,0.45)',
    borderRadius: '0 10px 10px 0',
    padding: '9px 12px',
    flexShrink: 0,
  },
  agentDot: {
    width: 6, height: 6, borderRadius: '50%',
    background: '#6500FF', flexShrink: 0,
    marginTop: 4, display: 'block',
  },
  agentText: {
    fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400,
    color: 'rgba(255,255,255,0.55)', lineHeight: 1.45,
  },
  dialWrap: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    flex: 1, minHeight: 0,
  },
  realtimeRow: {
    display: 'flex', alignItems: 'center', gap: 5,
    justifyContent: 'center', padding: '0 0 6px', flexShrink: 0,
  },
  realtimeText: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#F59E0B',
  },
  footer: {
    position: 'fixed',
    bottom: 83, left: 0, right: 0,
    padding: '0 16px', zIndex: 10,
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
