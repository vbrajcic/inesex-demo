import { useState } from 'react'
import { useLivePortfolio } from '../context/PortfolioContext'
import LockGreyOpen     from '../assets/LockGreyOpen.svg'
import LockPurpleClosed from '../assets/LockPurpleClosed.svg'

const DISPLAY_NAMES = {
  NVDA: 'NVIDIA', MSFT: 'Microsoft', AMD: 'AMD',
  SMCI: 'Super Micro', VTI: 'Vanguard ETF', IBIT: 'iShares BTC',
}
const CLEARBIT_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  SMCI: 'supermicro.com', IBIT: 'blackrock.com', VTI: 'vanguard.com',
}
const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24',
  SMCI: '#0066cc',  IBIT: '#f7931a', VTI: '#cc0000',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

function TickerLogo({ ticker }) {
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
  return (
    <div style={{ ...s.badge, background: containerBg }}>
      {domain && !failed ? (
        <img
          src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
          alt={ticker}
          style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={s.badgeLabel}>{ticker.slice(0, 4)}</span>
      )}
    </div>
  )
}

const WEIGHT_FLOOR = 1   // minimum allocation % per position

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M15 19L8 12L15 5" stroke="#FFFFFF" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Proportional redistribution ─────────────────────────────────────────────
// When ticker T changes to newPct, spread the delta across unlocked others.
// All values stay ≥ WEIGHT_FLOOR. Returns null if redistribution is impossible
// (all others locked), signalling snap-back.
function redistribute(weights, changedTicker, newPct, locked) {
  const clamped = Math.max(WEIGHT_FLOOR, newPct)
  const pool    = Object.keys(weights).filter(t => t !== changedTicker && !locked[t])

  if (pool.length === 0) return null   // snap back to previous

  const delta        = clamped - weights[changedTicker]
  const next         = { ...weights, [changedTicker]: clamped }
  let   toDistribute = -delta
  let   candidates   = [...pool]

  while (Math.abs(toDistribute) > 0.01 && candidates.length > 0) {
    const poolSum = candidates.reduce((s, t) => s + next[t], 0)
    if (poolSum <= 0) break
    let leftover     = 0
    const nextCands  = []
    for (const t of candidates) {
      const share    = (next[t] / poolSum) * toDistribute
      const proposed = next[t] + share
      if (proposed < WEIGHT_FLOOR) {
        leftover  += proposed - WEIGHT_FLOOR
        next[t]    = WEIGHT_FLOOR
      } else {
        next[t] = proposed
        nextCands.push(t)
      }
    }
    toDistribute = leftover
    candidates   = nextCands
  }

  // Normalise to exactly 100
  const total = Object.values(next).reduce((s, v) => s + v, 0)
  const diff  = parseFloat((100 - total).toFixed(8))
  if (Math.abs(diff) > 0.001) {
    const eligible = [...pool, changedTicker].filter(t => next[t] > WEIGHT_FLOOR + 0.01)
    if (eligible.length > 0) {
      const largest = eligible.reduce((a, b) => next[a] >= next[b] ? a : b)
      next[largest] = Math.max(WEIGHT_FLOOR, next[largest] + diff)
    }
  }

  return next
}

// ─── CashDistributionScreen ───────────────────────────────────────────────────

export default function CashDistributionScreen({ onBack, onDeploy }) {
  const { liveHoldings, livePortfolio } = useLivePortfolio()
  const maxBudget = livePortfolio.uninvested_cash_usd

  // Initialise budget to full cash amount
  const [budget, setBudget] = useState(() => maxBudget)

  // Initialise weights proportionally from portfolio weights, normalised to 100
  const [weights, setWeights] = useState(() => {
    const totalW = liveHoldings.reduce((s, h) => s + h.weight_pct, 0)
    const raw    = Object.fromEntries(
      liveHoldings.map(h => [h.ticker, (h.weight_pct / totalW) * 100])
    )
    // Fix rounding — assign remainder to largest
    const sum  = Object.values(raw).reduce((s, v) => s + v, 0)
    const diff = 100 - sum
    if (Math.abs(diff) > 0.001 && liveHoldings.length > 0) {
      const largest = liveHoldings.reduce((a, b) =>
        (raw[a.ticker] ?? 0) >= (raw[b.ticker] ?? 0) ? a : b
      )
      raw[largest.ticker] = Math.max(WEIGHT_FLOOR, (raw[largest.ticker] ?? 0) + diff)
    }
    return raw
  })

  const [locked, setLocked] = useState(() =>
    Object.fromEntries(liveHoldings.map(h => [h.ticker, false]))
  )

  // Budget slider gradient
  const budgetPct = maxBudget > 0 ? (budget / maxBudget) * 100 : 0
  const budgetBg  = `linear-gradient(to right, #5500FF ${budgetPct}%, rgba(255,255,255,0.10) ${budgetPct}%)`

  function handleWeightChange(ticker, newPct) {
    setWeights(prev => redistribute(prev, ticker, newPct, locked) ?? prev)
  }

  function toggleLock(ticker) {
    setLocked(prev => ({ ...prev, [ticker]: !prev[ticker] }))
  }

  return (
    <>
      <style>{`
        .ts-slider {
          width: 100%;
          outline: none;
          margin: 0;
        }
        .rb-slider {
          width: 100%;
          outline: none;
          margin: 0;
        }
        .rb-slider-locked {
          cursor: not-allowed;
        }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      `}</style>

      <div style={s.screen}>

        {/* ── Header ── */}
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <span style={s.headerTitle}>Distribute Cash</span>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>

          {/* ── DEPLOY section ── */}
          <div style={s.deploySection}>
            <p style={s.deployingLabel}>Deploying</p>
            <p style={s.deployAmount}>
              ${budget.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </p>
            <p style={s.deployAvailable}>
              of ${maxBudget.toLocaleString('en-US', { maximumFractionDigits: 0 })} available
            </p>
            <input
              type="range"
              className="ts-slider"
              min={Math.min(100, maxBudget)}
              max={maxBudget}
              step={10}
              value={budget}
              style={{ '--slider-track-fill': budgetBg }}
              onChange={e => setBudget(parseFloat(e.target.value))}
            />
            <div style={s.budgetRange}>
              <span style={s.rangeLabel}>$100</span>
              <span style={s.rangeLabel}>
                ${maxBudget.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>

          <div style={s.sectionDivider} />

          {/* ── Agent context card ── */}
          {(() => {
            const nvdaW = liveHoldings.find(h => h.ticker === 'NVDA')?.weight_pct ?? 0
            const ibitW = liveHoldings.find(h => h.ticker === 'IBIT')?.weight_pct ?? 0
            const obs = nvdaW > 35
              ? 'AMD is your most underweight AI position relative to your thesis — consider weighting deployment here before the next earnings cycle.'
              : ibitW < 6
              ? 'Your IBIT position is below your crypto proxy target. Topping up here adds BTC exposure without leaving the equities infrastructure.'
              : 'MSFT and AMD are showing relative strength this week. Your agent suggests weighting deployment toward these two positions.'
            return (
              <div style={s.agentCard}>
                <span style={s.agentDot} />
                <p style={s.agentText}>{obs}</p>
              </div>
            )
          })()}

          {/* ── ALLOCATION section ── */}
          <div style={s.section}>
            <p style={s.sectionLabel}>Allocation</p>

            {liveHoldings.map(h => {
              const w        = weights[h.ticker] ?? 0
              const amt      = budget * (w / 100)
              const isLocked = locked[h.ticker] ?? false
              const sliderBg = isLocked
                ? `linear-gradient(to right, rgba(101,0,255,0.35) ${w}%, rgba(255,255,255,0.05) ${w}%)`
                : `linear-gradient(to right, #5500FF ${w}%, rgba(255,255,255,0.10) ${w}%)`

              // All-time P&L
              const gainUsd   = (h.current_price - h.avg_cost) * h.shares
              const gainPct   = ((h.current_price - h.avg_cost) / h.avg_cost) * 100
              const gainPos   = gainUsd >= 0
              const gainSign  = gainPos ? '+' : ''
              const gainColor = gainPos ? '#00C896' : '#FF3B30'

              return (
                <div key={h.ticker} style={s.rowWrap}>

                  {/* ── Logo | ticker · name + gain | value + weight% | lock ── */}
                  <div style={s.rowTop}>
                    <TickerLogo ticker={h.ticker} />

                    {/* Left: ticker · name / all-time gain */}
                    <div style={s.rowLeft}>
                      <div style={s.rowMeta}>
                        <span style={s.rowTicker}>{h.ticker}</span>
                        <span style={s.rowDot}> · </span>
                        <span style={s.rowName}>{DISPLAY_NAMES[h.ticker] || h.ticker}</span>
                      </div>
                      <span style={{ ...s.rowGain, color: gainColor }}>
                        {gainSign}${Math.abs(gainUsd).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        {' · '}{gainSign}{gainPct.toFixed(1)}%
                      </span>
                    </div>

                    {/* Right: value + weight% stacked, lock centred to the right */}
                    <div style={s.rowRight}>
                      <div style={s.valueWeightCol}>
                        <span style={s.rowAmt}>
                          ${amt.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </span>
                        <span style={s.rowWeight}>{w.toFixed(1)}%</span>
                      </div>
                      <button style={s.lockBtn} onClick={() => toggleLock(h.ticker)}>
                        <img
                          src={isLocked ? LockPurpleClosed : LockGreyOpen}
                          alt={isLocked ? 'locked' : 'unlocked'}
                          style={{ width: 20, height: 20, filter: isLocked ? 'none' : 'brightness(0) invert(1)' }}
                        />
                      </button>
                    </div>
                  </div>

                  {/* ── Slider ── */}
                  <div style={{ ...s.sliderRow, opacity: isLocked ? 1 : 1 }}>
                    <input
                      type="range"
                      className={isLocked ? 'rb-slider rb-slider-locked' : 'rb-slider'}
                      min={WEIGHT_FLOOR}
                      max={100 - (liveHoldings.length - 1) * WEIGHT_FLOOR}
                      step={0.5}
                      value={w}
                      disabled={isLocked}
                      style={{ '--slider-track-fill': sliderBg, cursor: isLocked ? 'not-allowed' : 'pointer' }}
                      onChange={e => handleWeightChange(h.ticker, parseFloat(e.target.value))}
                    />
                  </div>

                </div>
              )
            })}
          </div>

        </div>

        {/* ── Fixed CTA ── */}
        <div style={s.fixedFooter}>
          <button
            style={s.ctaPrimary}
            onClick={() => onDeploy(weights, budget)}
          >
            Review Order
          </button>
        </div>

      </div>
    </>
  )
}

// ─── Styles — mirror TradeStackScreen exactly ─────────────────────────────────

const s = {
  screen: {
    background: '#0A0A0A',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '72px 16px 12px',
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '8px', display: 'flex', alignItems: 'center',
    width: 40, height: 40,
  },
  headerTitle: {
    fontFamily: 'var(--font-headline)',
    fontSize: 18, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  body: {
    padding: '4px 20px 80px',
  },
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11, fontWeight: 600,
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    margin: '0 0 10px',
  },
  deploySection: {
    marginBottom: 16,
  },
  deployingLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11, fontWeight: 600,
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    margin: '0 0 2px',
  },
  deployAmount: {
    fontFamily: 'var(--font-headline)',
    fontSize: 32, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.5px',
    textAlign: 'left',
    margin: '0 0 2px',
    lineHeight: 1.15,
  },
  deployAvailable: {
    fontFamily: 'var(--font)',
    fontSize: 13, fontWeight: 500,
    color: '#00C896',
    textAlign: 'left',
    margin: '0 0 10px',
  },
  agentCard: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#1E1E2E',
    borderRadius: 12,
    borderLeft: '3px solid rgba(85,0,255,0.7)',
    padding: '12px 14px',
    marginBottom: 20,
  },
  agentDot: {
    width: 7, height: 7, borderRadius: '50%',
    background: '#6500FF', marginTop: 3, flexShrink: 0,
    display: 'inline-block',
  },
  agentText: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500,
    color: 'rgba(255,255,255,0.82)', margin: 0, lineHeight: 1.5,
  },
  budgetRange: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  rangeLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11, color: '#D1D5DB',
  },
  sectionDivider: {
    height: 1,
    background: 'rgba(255,255,255,0.07)',
    marginBottom: 16,
  },
  // ── Rebalancer-style allocation rows ──
  rowWrap: {
    paddingTop: 14, paddingBottom: 14,
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  rowTop: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12,
  },
  badge: {
    width: 32, height: 32, borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  badgeLabel: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#FFFFFF',
  },
  rowLeft: {
    flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0,
  },
  rowMeta: {
    display: 'flex', alignItems: 'baseline', minWidth: 0, overflow: 'hidden',
  },
  rowGain: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500,
  },
  rowTicker: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '0.02em', flexShrink: 0,
  },
  rowDot: {
    fontFamily: 'var(--font)', fontSize: 12,
    color: '#D1D5DB', flexShrink: 0, margin: '0 2px',
  },
  rowName: {
    fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0,
  },
  rowRight: {
    display: 'flex', flexDirection: 'row', alignItems: 'center',
    flexShrink: 0, gap: 10,
  },
  valueWeightCol: {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3,
  },
  rowAmt: {
    fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF',
  },
  rowWeight: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#D1D5DB',
  },
  lockBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '2px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0,
  },
  sliderRow: {
    paddingLeft: 42,
  },
  fixedFooter: {
    position: 'fixed',
    bottom: '86px',
    left: '50%', transform: 'translateX(-50%)',
    width: 'calc(100% - 32px)', maxWidth: '361px',
    zIndex: 10,
  },
  ctaPrimary: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '16px 20px',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    color: '#FFFFFF',
    fontFamily: 'var(--font)',
    fontSize: 16, fontWeight: 700,
    border: 'none', borderRadius: 999,
    cursor: 'pointer', letterSpacing: '0.01em',
  },
}
