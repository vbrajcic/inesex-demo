import { useState, useRef } from 'react'
import { usePrices } from '../context/PriceContext'
import mockState from '../data/mockState'

const { holdings, watchlist, memory } = mockState

// ─── Logo helpers ─────────────────────────────────────────────────────────────
const CLEARBIT_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  AAPL: 'apple.com',  IBIT: 'blackrock.com',  VTI:  'vanguard.com',
  PLTR: 'palantir.com', LMT: 'lockheedmartin.com', RTX: 'rtx.com',
  COIN: 'coinbase.com', MSTR: 'strategy.com', SMCI: 'supermicro.com',
}
const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

function TickerLogo({ ticker, size = 30 }) {
  const [failed, setFailed] = useState(false)
  const domain    = CLEARBIT_DOMAINS[ticker]
  const fullBleed = FULL_BLEED.has(ticker)
  const padded    = PADDED.has(ticker)
  const inverted  = INVERTED.has(ticker)
  const containerBg = fullBleed ? 'transparent' : '#FFFFFF'
  const imgSize     = fullBleed ? '100%' : padded ? '88%' : '75%'
  return (
    <div style={{ width: size, height: size, borderRadius: 8, background: containerBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
      {domain && !failed ? (
        <img
          src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
          alt={ticker}
          style={{ width: imgSize, height: imgSize, display: 'block', objectFit: fullBleed ? 'cover' : 'contain', ...(inverted ? { filter: 'invert(1)' } : {}) }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={{ fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700, color: '#FFFFFF' }}>{ticker.slice(0, 4)}</span>
      )}
    </div>
  )
}

function LightningBolt() {
  return (
    <svg width="10" height="14" viewBox="0 0 12 16" fill="none">
      <path d="M7 1L1 9H6L5 15L11 7H6L7 1Z" fill="#F59E0B" stroke="#F59E0B"
        strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function getStaticPrice(ticker) {
  const h = holdings.find(x => x.ticker === ticker)
  if (h) return h.current_price
  const w = watchlist.find(x => x.ticker === ticker)
  if (w) return w.current_price
  return 1
}

// ─── CheckIcon ────────────────────────────────────────────────────────────────
function CheckIcon() {
  return (
    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(85,0,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(85,0,255,0.25)', marginBottom: 4 }}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7 14L12 19L21 9" stroke="#5500FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ─── TradeSheet ───────────────────────────────────────────────────────────────
// type: 'single' | 'tradestack' | 'rebalancer'
//
// single props:   insight, amount, mode
// tradestack:     budget, weights, tickers, themeName, thesis, alreadyHeld
// rebalancer:     targets
//
// callbacks: onCancel, onClose, onPortfolio

export default function TradeSheet({
  type,
  // single
  insight, amount, mode,
  // tradestack
  budget, weights, tickers, themeName, thesis, alreadyHeld,
  // rebalancer
  targets,
  // callbacks
  onCancel,
  onClose,
  onPortfolio,
}) {
  const { prices } = usePrices()
  const [phase, setPhase] = useState('confirm') // 'confirm' | 'success'

  // ── Drag to dismiss ──────────────────────────────────────────────
  const dragStart  = useRef(null)
  const [dragY, setDragY] = useState(0)

  function onPointerDown(e) {
    dragStart.current = e.clientY
  }
  function onPointerMove(e) {
    if (dragStart.current === null) return
    const dy = Math.max(0, e.clientY - dragStart.current)
    // Only engage drag after 8px movement so button clicks still fire
    if (dy > 8) setDragY(dy)
  }
  function onPointerUp() {
    if (dragY > 80) {
      phase === 'confirm' ? onCancel() : onClose()
    } else {
      setDragY(0)
    }
    dragStart.current = null
  }

  // ── Confirm ──────────────────────────────────────────────────────
  function handleConfirm() {
    setPhase('success')
  }

  // ════════════════════════════════════════════════════════════════
  // CONFIRM CONTENT
  // ════════════════════════════════════════════════════════════════

  function renderSingleConfirm() {
    const holding     = holdings.find(h => h.ticker === insight.ticker)
    const watchEntry  = !holding ? watchlist.find(w => w.ticker === insight.ticker) : null
    const asset       = holding || watchEntry
    const currentPrice = prices[insight.ticker] ?? asset?.current_price ?? 0
    const absAmount    = Math.abs(amount)
    const isBuying     = amount >= 0
    const shares       = currentPrice > 0 ? absAmount / currentPrice : 0
    const isRealtime   = mode === 'realtime'
    const agentLine    = insight.context
      ? insight.context.split('.')[0] + '.'
      : `${insight.ticker} — ${isRealtime ? 'executing in real time' : 'scheduled for next market open'}.`

    return (
      <>
        <div style={s.sheetHeader}>
          <span style={s.sheetTitle}>Review Order</span>
          <span style={s.sheetSub}>{insight.ticker} · ${currentPrice.toFixed(2)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <span style={{ ...s.modeChip, ...(isRealtime ? s.modeRealtime : s.modeSchedule) }}>
            {isRealtime ? <><LightningBolt /> Real-time execution</> : '⏱ Scheduled · Next market open'}
          </span>
        </div>

        <div style={s.summaryCard}>
          {[
            { label: 'Action',      value: `${isBuying ? 'Buy' : 'Sell'} ${insight.ticker}` },
            { label: 'Amount',      value: `$${absAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: 'Est. shares', value: `≈ ${shares.toFixed(4)}` },
            { label: 'Price',       value: `$${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: 'Order type',  value: 'Market order' },
          ].map((row, i, arr) => (
            <div key={row.label}>
              <div style={s.summaryRow}>
                <span style={s.summaryLabel}>{row.label}</span>
                <span style={s.summaryValue}>{row.value}</span>
              </div>
              {i < arr.length - 1 && <div style={s.divider} />}
            </div>
          ))}
        </div>

        <div style={s.agentLine}>
          <span style={s.agentDot} />
          <p style={s.agentText}>{agentLine}</p>
        </div>

        <p style={s.disclaimer}>
          {isRealtime
            ? 'Real-time orders execute immediately at the best available price.'
            : 'Scheduled orders execute at next market open. You may cancel before execution.'}
        </p>

        <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={handleConfirm}>
          {isBuying
            ? isRealtime ? 'Trade Now' : 'Schedule'
            : isRealtime ? 'Sell Now' : 'Schedule Sell'}
        </button>
      </>
    )
  }

  function renderTradeStackConfirm() {
    const items = (tickers || []).map((ticker, i) => {
      const pct    = (weights || [])[i] ?? 0
      const amt    = (budget  || 0) * (pct / 100)
      const price  = prices[ticker] ?? getStaticPrice(ticker)
      const shares = price > 0 ? amt / price : 0
      return { ticker, amt, shares, price }
    })
    const total = items.reduce((s, x) => s + x.amt, 0)

    return (
      <>
        <div style={s.sheetHeader}>
          <span style={s.sheetTitle}>Review TradeStack</span>
          <span style={s.sheetSub}>{themeName}</span>
        </div>

        <div style={s.summaryCard}>
          {items.map((item, i) => (
            <div key={item.ticker}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
                <TickerLogo ticker={item.ticker} size={32} />
                <div style={{ flex: 1 }}>
                  <div style={s.summaryValue}>Buy {item.ticker}</div>
                  <div style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>
                    ≈ {item.shares.toFixed(4)} shares @ ${item.price.toFixed(2)}
                  </div>
                </div>
                <span style={s.summaryValue}>
                  ${item.amt.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </span>
              </div>
              {i < items.length - 1 && <div style={s.divider} />}
            </div>
          ))}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '0 16px' }} />
          <div style={s.summaryRow}>
            <span style={s.summaryLabel}>Total</span>
            <span style={{ ...s.summaryValue, fontSize: 17 }}>
              ${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>

        {thesis && (
          <div style={s.agentLine}>
            <span style={s.agentDot} />
            <p style={s.agentText}>{thesis.split('.')[0]}.</p>
          </div>
        )}

        <p style={s.disclaimer}>Market orders execute at the best available price. Shares are estimated.</p>

        <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={handleConfirm}>Schedule TradeStack</button>
      </>
    )
  }

  function renderRebalancerConfirm() {
    const current = mockState.rebalancer.current_weights
    let count = 0, largest = null, largestDelta = 0
    Object.keys(targets || {}).forEach(ticker => {
      const delta = (targets[ticker] || 0) - (current[ticker] || 0)
      if (Math.abs(delta) > 0.1) count++
      if (Math.abs(delta) > Math.abs(largestDelta)) { largestDelta = delta; largest = ticker }
    })
    const sign = largestDelta > 0 ? '+' : ''
    const CONCENTRATION_CAP = memory.preference_state.concentration_cap_pct.per_position

    return (
      <>
        <div style={s.sheetHeader}>
          <span style={s.sheetTitle}>Schedule Rebalance</span>
          <span style={s.sheetSub}>Next market window</span>
        </div>

        <div style={s.summaryCard}>
          {[
            { label: 'Adjustments', value: `${count} position${count !== 1 ? 's' : ''}` },
            { label: 'Largest move', value: `${largest} ${sign}${largestDelta.toFixed(1)}%` },
            { label: 'Order type', value: 'Market orders' },
          ].map((row, i, arr) => (
            <div key={row.label}>
              <div style={s.summaryRow}>
                <span style={s.summaryLabel}>{row.label}</span>
                <span style={s.summaryValue}>{row.value}</span>
              </div>
              {i < arr.length - 1 && <div style={s.divider} />}
            </div>
          ))}
        </div>

        <div style={s.agentLine}>
          <span style={s.agentDot} />
          <p style={s.agentText}>
            This brings {largest} within your {CONCENTRATION_CAP}% concentration cap.
          </p>
        </div>

        <p style={s.disclaimer}>
          Rebalance executes at next market open. You'll receive confirmation once trades complete.
        </p>

        <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={handleConfirm}>Confirm Rebalance</button>
      </>
    )
  }

  // ════════════════════════════════════════════════════════════════
  // SUCCESS CONTENT
  // ════════════════════════════════════════════════════════════════

  function renderSuccess() {
    let title, subtitle, summaryBody

    if (type === 'single') {
      const holding      = holdings.find(h => h.ticker === insight?.ticker)
      const asset        = holding || watchlist.find(w => w.ticker === insight?.ticker)
      const currentPrice = prices[insight?.ticker] ?? asset?.current_price ?? 0
      const absAmount    = Math.abs(amount || 0)
      const isBuying     = (amount || 0) >= 0
      const shares       = currentPrice > 0 ? absAmount / currentPrice : 0
      const isRealtime   = mode === 'realtime'

      title    = 'Order placed'
      subtitle = `${insight?.ticker} · ${isBuying ? 'Buy' : 'Sell'} $${absAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      summaryBody = (
        <p style={s.successSummaryText}>
          {isRealtime ? 'Executing now at best available price' : <>Scheduled for <span style={{ color: '#FFF', fontWeight: 600 }}>next market open</span></>}<br />
          ≈ {shares.toFixed(4)} shares at ${currentPrice.toFixed(2)}
        </p>
      )
    } else if (type === 'tradestack') {
      const posCount = (tickers || []).length
      title    = 'TradeStack deployed'
      subtitle = themeName || 'Positions queued'
      summaryBody = (
        <p style={s.successSummaryText}>
          <span style={{ color: '#FFF', fontWeight: 600 }}>
            ${(budget || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>{' '}across {posCount} position{posCount !== 1 ? 's' : ''}<br />
          <span style={{ color: 'rgba(255,255,255,0.6)' }}>{(tickers || []).join(' · ')}</span>
        </p>
      )
    } else {
      title    = 'Rebalance scheduled'
      subtitle = 'Est. execution: next market window'
      summaryBody = (
        <p style={s.successSummaryText}>
          You'll receive a confirmation once the trades execute.
        </p>
      )
    }

    // Real-time single trades execute immediately → portfolio updates live → show View Portfolio
    // Everything else is scheduled → nothing in portfolio yet → single Done button
    const isRealtime = type === 'single' && mode === 'realtime'

    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0 16px', gap: 10 }}>
          <CheckIcon />
          <span style={s.successTitle}>{title}</span>
          <span style={s.successSub}>{subtitle}</span>
          <div style={s.successCard}>{summaryBody}</div>
        </div>

        {isRealtime ? (
          <div style={s.buttonRow}>
            <button style={s.ctaOutline} onClick={onClose}>Close</button>
            <button style={s.ctaPrimary} onClick={onPortfolio}>View Portfolio</button>
          </div>
        ) : (
          <button style={{ ...s.ctaPrimary, width: '100%' }} onClick={onClose}>Done</button>
        )}
      </>
    )
  }

  // ════════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════════

  function renderContent() {
    if (phase === 'success') return renderSuccess()
    if (type === 'single')     return renderSingleConfirm()
    if (type === 'tradestack') return renderTradeStackConfirm()
    if (type === 'rebalancer') return renderRebalancerConfirm()
    return null
  }

  return (
    <>
      {/* Backdrop */}
      <div
        style={s.backdrop}
        onClick={() => { if (phase === 'confirm') onCancel() }}
      />

      {/* Inset floating card */}
      <div
        style={{
          ...s.sheet,
          transform: `translateY(${dragY}px)`,
          transition: dragY > 0 ? 'none' : 'transform 0.35s cubic-bezier(0.32,0.72,0,1)',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {/* Handle bar */}
        <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.2)', margin: '0 auto 20px' }} />

        <div style={s.sheetBody}>
          {renderContent()}
        </div>
      </div>
    </>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'fixed',
    bottom: 66, left: 12, right: 12,
    zIndex: 201,
    background: 'linear-gradient(160deg, #1C0F3F 0%, #110A2A 60%, #0D0D1A 100%)',
    borderRadius: 24,
    boxShadow: '0 -4px 60px rgba(101,0,255,0.25), 0 0 0 1px rgba(101,0,255,0.15)',
    maxHeight: 'calc(100vh - 120px)',
    overflowY: 'auto',
    padding: '20px 0 0',
  },
  sheetBody: {
    padding: '0 20px 16px',
  },
  sheetHeader: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 3, marginBottom: 16, paddingTop: 4,
  },
  sheetTitle: { fontFamily: 'var(--font)', fontSize: 17, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px' },
  sheetSub:   { fontFamily: 'var(--font)', fontSize: 12, color: '#9CA3AF' },

  modeChip:     { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, borderRadius: 999, padding: '5px 14px', display: 'flex', alignItems: 'center', gap: 6 },
  modeSchedule: { background: 'rgba(255,255,255,0.06)', color: '#D1D5DB', border: '1px solid rgba(255,255,255,0.1)' },
  modeRealtime: { background: 'rgba(245,158,11,0.08)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)' },

  summaryCard:  { background: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: '4px 0', marginBottom: 14, border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' },
  summaryRow:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 16px' },
  summaryLabel: { fontFamily: 'var(--font)', fontSize: 15, color: '#D1D5DB' },
  summaryValue: { fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, color: '#FFFFFF' },
  divider:      { height: 1, background: 'rgba(255,255,255,0.06)', marginLeft: 16 },

  agentLine: { display: 'flex', alignItems: 'flex-start', gap: 10, background: 'rgba(85,0,255,0.06)', borderRadius: 10, padding: '12px 14px', marginBottom: 12, border: '1px solid rgba(85,0,255,0.15)' },
  agentDot:  { width: 7, height: 7, borderRadius: '50%', background: '#5500FF', marginTop: 4, flexShrink: 0, display: 'block' },
  agentText: { fontFamily: 'var(--font)', fontSize: 13, color: 'rgba(255,255,255,0.65)', margin: 0, lineHeight: 1.5 },

  disclaimer: { fontFamily: 'var(--font)', fontSize: 11, color: '#6B7280', lineHeight: 1.5, margin: '0 0 16px', textAlign: 'center' },

  buttonRow:  { display: 'flex', gap: 10 },
  ctaOutline: { flex: 1, padding: '16px', background: 'transparent', color: '#FFFFFF', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, border: '1.5px solid #6600FF', borderRadius: 999, cursor: 'pointer', letterSpacing: '0.01em' },
  ctaPrimary: { flex: 1, padding: '16px', background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)', color: '#FFFFFF', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 600, border: 'none', borderRadius: 999, cursor: 'pointer', letterSpacing: '0.01em', boxShadow: '0 4px 20px rgba(85,0,255,0.3)' },

  successTitle: { fontFamily: 'var(--font)', fontSize: 22, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.4px' },
  successSub:   { fontFamily: 'var(--font)', fontSize: 15, color: 'rgba(255,255,255,0.55)' },
  successCard:  {
    background: 'transparent',
    borderRadius: 14,
    padding: '16px 20px',
    borderTop: '1px solid rgba(120,0,255,0.3)',
    borderRight: '1px solid rgba(120,0,255,0.3)',
    borderBottom: '1px solid rgba(120,0,255,0.3)',
    borderLeft: '4px solid #7700FF',
    boxShadow: '-2px 0 12px rgba(119,0,255,0.5)',
    width: '100%',
    boxSizing: 'border-box',
    marginTop: 4,
  },
  successSummaryText: { fontFamily: 'var(--font)', fontSize: 13, color: 'rgba(255,255,255,0.8)', margin: 0, textAlign: 'center', lineHeight: 1.8 },
}
