import { useState, useMemo } from 'react'
import mockState from '../data/mockState'
import { usePrices } from '../context/PriceContext'
import { usePortfolio, useLivePortfolio } from '../context/PortfolioContext'
import { useBasket } from '../context/BasketContext'

const { holdings, watchlist, theme_baskets, pending_tradestack } = mockState

function getStaticPrice(ticker) {
  const h = holdings.find(x => x.ticker === ticker)
  if (h) return h.current_price
  const w = watchlist.find(x => x.ticker === ticker)
  if (w) return w.current_price
  return 1
}

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M15 19L8 12L15 5" stroke="#FFFFFF" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function TradeStackScreen({ onBack, onReview, themeId }) {
  const { cash }          = usePortfolio()
  const { livePortfolio } = useLivePortfolio()
  const { prices }        = usePrices()
  const { buyStocks }     = useBasket()
  const maxBudget         = cash

  // ── Resolve theme from prop or fall back to basket / default cash-deploy ──
  const resolvedTheme = themeId
    ? (theme_baskets.find(t => t.theme_tag === themeId) ||
       theme_baskets.find(t => t.theme_id === themeId) ||
       theme_baskets[0])
    : null

  const isBasketExecute = !themeId && buyStocks.length > 0
  const themeName    = resolvedTheme?.theme_name || (isBasketExecute ? 'Execute Queue' : 'Deploy Cash')
  const thesis       = resolvedTheme?.thesis     || (isBasketExecute ? 'Review and execute your queued positions.' : 'Deploy your uninvested cash across diversified positions.')
  const alreadyHeld  = resolvedTheme?.already_held || []
  const TICKERS      = resolvedTheme
    ? resolvedTheme.tickers.filter(t => !alreadyHeld.includes(t))
    : isBasketExecute
    ? buyStocks.map(s => s.ticker)
    : pending_tradestack.tickers

  const tickerCount = TICKERS.length

  // ── Initial equal weights ──
  const initWeights = useMemo(() => {
    if (resolvedTheme?.suggested_weights?.length === tickerCount) {
      return resolvedTheme.suggested_weights
    }
    // Equal split
    const eq = Math.floor(100 / tickerCount)
    return TICKERS.map((_, i) =>
      i === tickerCount - 1 ? 100 - eq * (tickerCount - 1) : eq
    )
  }, [themeId])

  const [budget,  setBudget]  = useState(() => cash)
  const [weights, setWeights] = useState(initWeights)

  function getLivePrice(ticker) {
    return prices[ticker] ?? getStaticPrice(ticker)
  }

  // ── Weight change — keep all weights summing to 100 ──
  function handleWeightChange(index, newVal) {
    const clamped = Math.min(99, Math.max(1, newVal))
    const delta   = clamped - weights[index]
    const others  = weights.map((w, i) => i !== index ? w : null).filter(w => w !== null)
    const otherSum = others.reduce((s, w) => s + w, 0)
    if (otherSum <= 0) return
    const newWeights = weights.map((w, i) => {
      if (i === index) return clamped
      return Math.max(1, w - (w / otherSum) * delta)
    })
    // Normalise to exactly 100
    const total = newWeights.reduce((s, w) => s + w, 0)
    const diff  = 100 - total
    const largestOther = newWeights.reduce((maxI, w, i) =>
      i !== index && w >= newWeights[maxI] ? i : maxI, index === 0 ? 1 : 0)
    newWeights[largestOther] = Math.max(1, newWeights[largestOther] + diff)
    setWeights(newWeights)
  }

  const amounts  = weights.map(w => budget * (w / 100))
  const budgetPct = maxBudget > 0 ? (budget / maxBudget) * 100 : 0
  const budgetBg  = `linear-gradient(to right, #5500FF ${budgetPct}%, rgba(255,255,255,0.1) ${budgetPct}%)`

  return (
    <>
      <style>{`.ts-slider { width: 100%; outline: none; margin: 0; }`}</style>

      <div style={s.screen}>
        {/* Header */}
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <span style={s.headerTitle}>{themeName}</span>
          <div style={{ width: 40 }} />
        </div>

        <div style={s.body}>
          {/* Thesis */}
          <p style={s.thesis}>{thesis}</p>

          {/* Adding to existing — only show if held positions exist */}
          {alreadyHeld.length > 0 && (
            <div style={s.existingRow}>
              <span style={s.existingLabel}>Adding to existing:</span>
              <span style={s.existingTickers}>{alreadyHeld.join(' · ')}</span>
            </div>
          )}

          {/* Budget */}
          <div style={s.section}>
            <p style={s.sectionLabel}>Deploy</p>
            <p style={s.budgetDisplay}>
              ${budget.toLocaleString('en-US', { maximumFractionDigits: 0 })}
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
              <span style={s.rangeLabel}>${maxBudget.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <div style={s.sectionDivider} />

          {/* Allocation */}
          <div style={s.section}>
            <p style={s.sectionLabel}>Allocation</p>
            {TICKERS.map((ticker, i) => {
              const w   = weights[i]
              const trackBg = `linear-gradient(to right, #5500FF ${w}%, rgba(255,255,255,0.1) ${w}%)`
              return (
                <div key={ticker} style={s.allocationRow}>
                  <span style={s.allocTicker}>{ticker}</span>
                  <div style={s.sliderWrap}>
                    <input
                      type="range"
                      className="ts-slider"
                      min={1}
                      max={99}
                      step={1}
                      value={w}
                      style={{ '--slider-track-fill': trackBg }}
                      onChange={e => handleWeightChange(i, parseFloat(e.target.value))}
                    />
                  </div>
                  <span style={s.allocPct}>{Math.round(w)}%</span>
                  <span style={s.allocAmt}>
                    ${amounts[i].toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* CTA */}
        <div style={s.fixedFooter}>
          <button
            style={s.ctaPrimary}
            onClick={() => onReview(budget, weights)}
          >
            Review Order
          </button>
        </div>
      </div>
    </>
  )
}

const s = {
  screen:      { background: '#0A0A0A' },
  header:      { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '72px 16px 12px' },
  backBtn:     { background: 'none', border: 'none', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center', width: 40, height: 40 },
  headerTitle: { fontFamily: 'var(--font-headline)', fontSize: 18, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px' },
  body:        { padding: '4px 20px 80px' },
  thesis:      { fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', lineHeight: 1.5, margin: '0 0 16px' },
  existingRow: { display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '10px 12px', marginBottom: 24 },
  existingLabel:   { fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB' },
  existingTickers: { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color: '#D1D5DB', letterSpacing: '0.02em' },
  section:         { marginBottom: 28 },
  sectionLabel:    { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 10px' },
  budgetDisplay:   { fontFamily: 'var(--font-headline)', fontSize: 42, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-1.5px', margin: '0 0 14px', lineHeight: 1 },
  budgetRange:     { display: 'flex', justifyContent: 'space-between', marginTop: 6 },
  rangeLabel:      { fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' },
  allocationRow:   { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 },
  allocTicker:     { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.02em', minWidth: 38 },
  sliderWrap:      { flex: 1 },
  allocPct:        { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF', minWidth: 34, textAlign: 'right' },
  allocAmt:        { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, color: '#D1D5DB', minWidth: 56, textAlign: 'right' },
  sectionDivider:  { height: 1, background: 'rgba(255,255,255,0.07)', marginBottom: 16 },
  fixedFooter:     { position: 'fixed', bottom: '86px', left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 32px)', maxWidth: '361px', zIndex: 10 },
  ctaPrimary:      { width: '100%', padding: '16px', background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)', color: '#FFFFFF', fontFamily: 'var(--font)', fontSize: 16, fontWeight: 600, border: 'none', borderRadius: 999, cursor: 'pointer', letterSpacing: '0.01em' },
}
