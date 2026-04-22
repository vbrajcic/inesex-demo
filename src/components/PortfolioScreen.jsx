import { useState, useEffect } from 'react'
import mockState from '../data/mockState'
import { useLivePortfolio } from '../context/PortfolioContext'
import { useBasket } from '../context/BasketContext'
import PortfolioChart from './PortfolioChart'
import PiggyBank from '../assets/PiggyBank.svg'
import CashDeploySheet from './CashDeploySheet'

// ─── Logo config ─────────────────────────────────────────────────────────────

const CLEARBIT_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  AAPL: 'apple.com',  SMCI: 'supermicro.com', IBIT: 'blackrock.com',
  VTI:  'vanguard.com',
}

// Brand colours for the guaranteed fallback badge
const BADGE_COLORS = {
  NVDA: '#76b900',
  MSFT: '#00a4ef',
  AMD:  '#ed1c24',
  AAPL: '#555555',
  SMCI: '#0066cc',
  IBIT: '#f7931a',
  VTI:  '#cc0000',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const DISPLAY_NAMES = {
  NVDA: 'NVIDIA Corp.',
  MSFT: 'Microsoft Corp.',
  AMD:  'Advanced Micro Devices',
  AAPL: 'Apple Inc.',
  SMCI: 'Super Micro Computer',
  IBIT: 'iShares Bitcoin Trust',
  VTI:  'Vanguard Total Market ETF',
}

// ─── TickerLogo ───────────────────────────────────────────────────────────────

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

  if (!domain || failed) {
    return (
      <div style={{ ...s.logoFallback, background: bg }}>
        <span style={s.badgeLabel}>{ticker.length <= 4 ? ticker : ticker.slice(0, 3)}</span>
      </div>
    )
  }

  return (
    <div style={{ ...s.logoFallback, background: containerBg, overflow: 'hidden' }}>
      <img
        src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

// ─── AgentNarrativeCard ───────────────────────────────────────────────────────

function AgentNarrativeCard() {
  return (
    <div style={s.agentCard}>
      <span style={s.agentDot} />
      <p style={s.agentText}>
        NVDA +4.2% post-earnings driving today's gain. AMD pulling back slightly.
      </p>
    </div>
  )
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message }) {
  return <div style={s.toast}>{message}</div>
}

// ─── HoldingSheet ─────────────────────────────────────────────────────────────

function HoldingSheet({ holding, onAddToBasket, onTrade, onClose }) {
  const displayName = DISPLAY_NAMES[holding.ticker] || holding.name
  const isPos = holding.pct_change_today >= 0
  const pctStr = `${isPos ? '+' : ''}${holding.pct_change_today.toFixed(2)}%`

  return (
    <>
      <div style={s.backdrop} onClick={onClose} />
      <div style={s.sheet}>
        <div style={s.sheetHandle} />

        {/* Header */}
        <div style={s.sheetHeader}>
          <div style={s.sheetLogoWrap}>
            <TickerLogo ticker={holding.ticker} />
          </div>
          <div style={s.sheetMeta}>
            <div style={s.sheetNameLine}>
              <span style={s.sheetTicker}>{holding.ticker}</span>
              <span style={s.sheetDot}> · </span>
              <span style={s.sheetName}>{displayName}</span>
            </div>
            <div style={s.sheetPriceLine}>
              <span style={s.sheetPrice}>
                ${holding.current_price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span style={{ ...s.sheetPct, color: isPos ? '#00C896' : '#FF3B30' }}>{pctStr} today</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={s.sheetActions}>
          <button style={s.sheetBtnOutline} onClick={onAddToBasket}>Add to Basket</button>
          <button style={s.sheetBtnPurple} onClick={onTrade}>Trade</button>
        </div>
      </div>
    </>
  )
}

// ─── BasketQueueSheet ─────────────────────────────────────────────────────────

function BasketQueueSheet({ onBuy, onSell, onClose }) {
  return (
    <>
      <div style={{ ...s.backdrop, zIndex: 112 }} onClick={onClose} />
      <div style={{ ...s.sheet, zIndex: 113 }}>
        <div style={s.sheetHandle} />
        <p style={s.queueTitle}>How would you like to queue this asset?</p>
        <div style={s.sheetActions}>
          <button style={s.sheetBtnOutline} onClick={onSell}>Sell</button>
          <button style={s.sheetBtnPurple} onClick={onBuy}>Buy</button>
        </div>
      </div>
    </>
  )
}

// ─── HoldingRow ──────────────────────────────────────────────────────────────

function HoldingRow({ holding, onTap }) {
  const displayName = DISPLAY_NAMES[holding.ticker] || holding.name

  const gainUsd = (holding.current_price - holding.avg_cost) * holding.shares
  const gainPct = ((holding.current_price - holding.avg_cost) / holding.avg_cost) * 100
  const gainPos  = gainUsd >= 0
  const gainSign = gainPos ? '+' : ''
  const gainColor = gainPos ? '#00C896' : '#FF3B30'

  return (
    <div style={{ ...s.row, cursor: 'pointer' }} onClick={onTap}>
      {/* Logo */}
      <div style={s.logoWrap}>
        <TickerLogo ticker={holding.ticker} />
      </div>

      {/* Left: ticker · name + all-time gain */}
      <div style={s.rowLeft}>
        <span style={s.rowHeader}>
          <span style={s.rowTicker}>{holding.ticker}</span>
          <span style={s.rowDot}> · </span>
          <span style={s.rowName}>{displayName}</span>
        </span>
        <span style={{ ...s.rowGain, color: gainColor }}>
          {gainSign}${Math.abs(gainUsd).toLocaleString('en-US', { maximumFractionDigits: 0 })}
          {' · '}{gainSign}{gainPct.toFixed(1)}%
        </span>
      </div>

      {/* Right: position value + weight */}
      <div style={s.rowRight}>
        <span style={s.rowValue}>
          ${holding.value_usd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
        </span>
        <span style={s.rowWeight}>
          {holding.weight_pct.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}

// ─── CashRow ─────────────────────────────────────────────────────────────────

function CashRow({ portfolio, onDeploy }) {
  return (
    <div style={{ ...s.row, ...s.cashRow }}>
      <div style={s.logoWrap}>
        <img src={PiggyBank} alt="Cash" style={{ width: 32, height: 32, display: 'block' }} />
      </div>
      <div style={s.rowLeft}>
        <span style={s.rowHeader}>
          <span style={s.rowTicker}>CASH</span>
          <span style={s.rowDot}> · </span>
          <span style={s.rowName}>Uninvested cash</span>
        </span>
        <button style={s.deployLink} onClick={onDeploy}>Deploy capital →</button>
      </div>
      <div style={s.rowRight}>
        <span style={s.rowValue}>
          ${portfolio.uninvested_cash_usd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
        </span>
        <span style={s.rowWeight}>
          {portfolio.cash_pct.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}

// ─── PortfolioScreen ─────────────────────────────────────────────────────────

const SORT_OPTIONS = ['Value', 'P/L: High to Low', 'P/L: Low to High']

function sortHoldings(holdings, sort) {
  return [...holdings].sort((a, b) => {
    if (sort === 'P/L: High to Low' || sort === 'P/L: Low to High') {
      const gainA = (a.current_price - a.avg_cost) * a.shares
      const gainB = (b.current_price - b.avg_cost) * b.shares
      return sort === 'P/L: High to Low' ? gainB - gainA : gainA - gainB
    }
    return b.value_usd - a.value_usd
  })
}

function SortDropdown({ sort, setSort }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative' }}>
      <button style={s.sortPill} onClick={() => setOpen(o => !o)}>
        <span>Sort by: {sort}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}>
          <path d="M2 3.5L5 6.5L8 3.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <>
          {/* Backdrop to close on outside tap */}
          <div style={s.sortBackdrop} onClick={() => setOpen(false)} />
          <div style={s.sortMenu}>
            {SORT_OPTIONS.map(o => (
              <button
                key={o}
                style={{ ...s.sortMenuItem, ...(sort === o ? s.sortMenuItemActive : {}) }}
                onClick={() => { setSort(o); setOpen(false) }}
              >
                {sort === o && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ flexShrink: 0 }}>
                    <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#FFFFFF" strokeWidth="1.5"
                      strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <span>{o}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function PortfolioScreen({ onTradeStack, deployHandlers, onNavigateToAsset }) {
  const { liveHoldings, livePortfolio } = useLivePortfolio()
  const { addStock, addToSellQueue }     = useBasket()

  // Use mockState as source of truth for portfolio totals and holding data
  const portfolio = {
    ...livePortfolio,
    total_value_usd:      mockState.portfolio.total_value_usd,
    uninvested_cash_usd:  mockState.portfolio.uninvested_cash_usd,
    cash_pct:             mockState.portfolio.cash_pct,
    pct_change_today:     mockState.portfolio.pct_change_today,
    pct_change_today_usd: mockState.portfolio.pct_change_today_usd,
    all_time_gain_pct:    mockState.portfolio.all_time_gain_pct,
    all_time_gain_usd:    mockState.portfolio.all_time_gain_usd,
  }

  // Compute holding values and weights directly from mockState
  const holdings = mockState.holdings.map(h => ({
    ...h,
    value_usd:  h.shares * h.current_price,
    weight_pct: mockState.weights[h.ticker] ?? h.weight_pct,
  }))

  const [sort,            setSort]            = useState('Value')
  const [selectedHolding, setSelectedHolding] = useState(null)
  const [showQueueSheet,  setShowQueueSheet]  = useState(false)
  const [showDeploySheet, setShowDeploySheet] = useState(false)
  const [toast,           setToast]           = useState(null)

  const sortedHoldings = sortHoldings(holdings, sort)

  function showToast(msg) {
    setToast(msg)
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  function holdingToStock(h) {
    return {
      ticker:       h.ticker,
      name:         DISPLAY_NAMES[h.ticker] || h.name,
      price:        h.current_price,
      pctChange:    h.pct_change_today,
      dollarChange: h.current_price * (h.pct_change_today / 100),
      weight_pct:   h.weight_pct,
    }
  }

  function handleAddToBasket() {
    setShowQueueSheet(true)
  }

  function handleQueueBuy() {
    addStock(holdingToStock(selectedHolding))
    setShowQueueSheet(false)
    setSelectedHolding(null)
    showToast('Added to basket ✓')
  }

  function handleQueueSell() {
    addToSellQueue(selectedHolding.ticker)
    setShowQueueSheet(false)
    setSelectedHolding(null)
    showToast('Added to sell queue ✓')
  }

  function handleTrade() {
    addStock(holdingToStock(selectedHolding))
    setSelectedHolding(null)
    onTradeStack?.()
  }

  const isPos     = portfolio.pct_change_today >= 0
  const deltaSign = isPos ? '+' : ''

  return (
    <div style={s.screen}>
      {/* Header */}
      <div style={s.header}>
        <p style={s.headerLabel}>Portfolio</p>
        <p style={s.totalValue}>
          ${portfolio.total_value_usd.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
        <p style={s.dayChange}>
          <span style={{ color: isPos ? '#00C896' : '#FF3B30' }}>
            {deltaSign}${portfolio.pct_change_today_usd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
          <span style={s.separator}> · </span>
          <span style={{ color: isPos ? '#00C896' : '#FF3B30' }}>
            {deltaSign}{portfolio.pct_change_today.toFixed(2)}% today
          </span>
        </p>
        {portfolio.all_time_gain_pct != null && (
          <p style={s.allTimeGain}>
            +{portfolio.all_time_gain_pct.toFixed(1)}% all time
          </p>
        )}
      </div>

      {/* Agent narrative card */}
      <AgentNarrativeCard />

      {/* Chart */}
      <PortfolioChart holdings={holdings} portfolio={portfolio} chartData={mockState.chartData} />

      {/* Holdings header row */}
      <div style={s.holdingsHeader}>
        <p style={s.sectionLabel}>Holdings</p>
        <SortDropdown sort={sort} setSort={setSort} />
      </div>

      {/* Holdings list */}
      <div style={s.list}>
        {sortedHoldings.map(h => (
          <HoldingRow key={h.ticker} holding={h} onTap={() => { if (h.ticker !== 'NVDA') return; onNavigateToAsset ? onNavigateToAsset(h.ticker) : setSelectedHolding(h) }} />
        ))}
        <CashRow portfolio={portfolio} onDeploy={() => setShowDeploySheet(true)} />
      </div>

      {/* Cash deploy sheet */}
      {showDeploySheet && deployHandlers && (
        <CashDeploySheet
          cashAmount={portfolio.uninvested_cash_usd}
          onAddToExisting={deployHandlers.onAddToExisting}
          onInvestNew={deployHandlers.onInvestNew}
          onKeepCash={deployHandlers.onKeepCash}
          onClose={() => setShowDeploySheet(false)}
        />
      )}

      {/* Holding detail sheet */}
      {selectedHolding && !showQueueSheet && (
        <HoldingSheet
          holding={selectedHolding}
          onAddToBasket={handleAddToBasket}
          onTrade={handleTrade}
          onClose={() => setSelectedHolding(null)}
        />
      )}

      {/* Basket queue choice sheet */}
      {showQueueSheet && (
        <BasketQueueSheet
          onBuy={handleQueueBuy}
          onSell={handleQueueSell}
          onClose={() => { setShowQueueSheet(false); setSelectedHolding(null) }}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast} />}
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  screen: {
    paddingTop: 64,
    paddingBottom: 83,
  },
  header: {
    padding: '8px 20px 0',
    marginBottom: 10,
  },
  headerLabel: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 600,
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    margin: '0 0 4px',
  },
  totalValue: {
    fontFamily: 'var(--font-headline)',
    fontSize: 38,
    fontWeight: 700,
    color: '#FFFFFF',
    margin: 0,
    letterSpacing: '-1.5px',
    lineHeight: 1.1,
  },
  dayChange: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 500,
    margin: '2px 0 0',
  },
  separator: {
    color: '#D1D5DB',
  },
  allTimeGain: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#D1D5DB',
    margin: '3px 0 0',
  },
  agentCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    background: '#161616',
    borderRadius: 12,
    padding: '10px 14px',
    margin: '0 20px 10px',
    borderLeft: '3px solid #5500FF',
    boxShadow: '0 2px 8px rgba(85,0,255,0.15)',
  },
  agentDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: '#6500FF',
    flexShrink: 0,
    marginTop: 4,
  },
  agentText: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 400,
    color: 'rgba(255,255,255,0.85)',
    margin: 0,
    lineHeight: 1.5,
  },
  holdingsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingRight: 16,
    marginBottom: 4,
  },
  sectionLabel: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 600,
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    margin: 0,
  },
  sortPill: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    background: 'rgba(255,255,255,0.07)',
    border: 'none',
    borderRadius: 99,
    padding: '4px 10px 4px 12px',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
    color: '#D1D5DB',
  },
  sortBackdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 10,
  },
  sortMenu: {
    position: 'absolute',
    top: 'calc(100% + 5px)',
    right: 0,
    background: '#1E1E1E',
    borderRadius: 10,
    padding: '3px',
    zIndex: 20,
    width: 'max-content',
    boxShadow: '0 6px 16px rgba(0,0,0,0.5)',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  sortMenuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    width: '100%',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 400,
    color: 'rgba(255,255,255,0.75)',
    padding: '6px 10px',
    borderRadius: 7,
    textAlign: 'left',
    whiteSpace: 'nowrap',
  },
  sortMenuItemActive: {
    color: '#FFFFFF',
    fontWeight: 600,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  cashRow: {
    borderBottom: 'none',
  },
  logoWrap: {
    flexShrink: 0,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    display: 'block',
    background: '#1E1E1E',
  },
  logoFallback: {
    width: 32,
    height: 32,
    borderRadius: 10,
    background: '#2A2A2A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '0.02em',
  },
  rowLeft: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    minWidth: 0,
  },
  rowHeader: {
    display: 'flex',
    alignItems: 'baseline',
    minWidth: 0,
  },
  rowTicker: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '0.02em',
    flexShrink: 0,
  },
  rowDot: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    color: '#D1D5DB',
    flexShrink: 0,
    margin: '0 2px',
  },
  rowName: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 400,
    color: '#D1D5DB',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    minWidth: 0,
  },
  rowGain: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
  },
  deployLink: {
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 600,
    color: '#6500FF',
    textAlign: 'left',
  },
  rowRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  rowValue: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  rowWeight: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
    color: '#D1D5DB',
  },

  // ── Bottom sheet ───
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    zIndex: 110,
  },
  sheet: {
    position: 'fixed',
    bottom: 66,
    left: 16,
    right: 16,
    background: '#1C1C1E',
    borderRadius: 24,
    padding: '20px 20px 24px',
    zIndex: 111,
    boxShadow: '0 8px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)',
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 99,
    background: 'rgba(255,255,255,0.15)',
    margin: '0 auto 20px',
  },
  sheetHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    paddingLeft: 2,
  },
  sheetLogoWrap: {
    flexShrink: 0,
  },
  sheetMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    minWidth: 0,
  },
  sheetNameLine: {
    display: 'flex',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  sheetTicker: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '0.02em',
    flexShrink: 0,
  },
  sheetDot: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    color: '#D1D5DB',
    margin: '0 3px',
    flexShrink: 0,
  },
  sheetName: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    color: '#D1D5DB',
  },
  sheetPriceLine: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 8,
  },
  sheetPrice: {
    fontFamily: 'var(--font)',
    fontSize: 16,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  sheetPct: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 500,
  },
  sheetActions: {
    display: 'flex',
    gap: 10,
  },
  sheetBtnOutline: {
    flex: 1,
    padding: '14px',
    background: 'transparent',
    border: '1.5px solid #6600FF',
    borderRadius: 999,
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    color: '#FFFFFF',
  },
  sheetBtnPurple: {
    flex: 1,
    padding: '14px',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    border: 'none',
    borderRadius: 999,
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    color: '#FFFFFF',
    boxShadow: '0 3px 12px rgba(85,0,255,0.35)',
  },
  queueTitle: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    color: '#FFFFFF',
    margin: '0 0 20px',
    paddingLeft: 2,
    lineHeight: 1.4,
  },

  // ── Toast ───
  toast: {
    position: 'fixed',
    bottom: 66,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(30,30,30,0.95)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 999,
    padding: '10px 20px',
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 600,
    color: '#FFFFFF',
    zIndex: 120,
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
  },
}
