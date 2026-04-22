import { useBasket } from '../context/BasketContext'
import { useLivePortfolio } from '../context/PortfolioContext'
import { useState, useRef } from 'react'
import mockState from '../data/mockState'

// ─── Ticker assets ────────────────────────────────────────────────────────────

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

const TV_NAMES = {
  NVDA: 'nvidia', MSFT: 'microsoft', AMD: 'amd',
  SMCI: 'super-micro-computer', IBIT: 'ishares-bitcoin-trust',
  VTI:  'vanguard-total-stock-market',
}
const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24', SMCI: '#0066cc',
  IBIT: '#f7931a', VTI:  '#cc0000',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

function TickerBadge({ ticker }) {
  return (
    <div style={{ ...s.logoBadge, background: BADGE_COLORS[ticker] || '#2A2A2A' }}>
      <span style={s.badgeLabel}>{ticker.slice(0, 4)}</span>
    </div>
  )
}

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
      <div style={{ ...s.logoBadge, background: bg }}>
        <span style={s.badgeLabel}>{ticker.slice(0, 4)}</span>
      </div>
    )
  }

  return (
    <div style={{ ...s.logoBadge, background: containerBg, overflow: 'hidden' }}>
      <img
        src={`https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ChangeLabel({ pctChange, dollarChange }) {
  const up    = pctChange >= 0
  const color = up ? '#00C896' : '#FF3B30'
  const arrow = up ? '↑' : '↓'
  const pct   = `${up ? '+' : ''}${pctChange.toFixed(2)}%`
  const dol   = `${dollarChange >= 0 ? '+' : '−'}$${Math.abs(dollarChange).toFixed(2)}`
  return <span style={{ ...s.changeLabel, color }}>{arrow} {pct} · {dol}</span>
}

function SectionLabel({ label }) {
  return <p style={s.sectionLabel}>{label}</p>
}

function Divider() {
  return <div style={s.divider} />
}

// ─── Section 1: Smart Stack carousel ──────────────────────────────────────────

const THEME_COLORS = {
  THEME_AI:      { color: '#6500FF', border: 'rgba(101,0,255,0.3)',   bg: 'linear-gradient(135deg, rgba(101,0,255,0.12) 0%, #13132A 65%)' },
  THEME_DEFENCE: { color: '#00BCD4', border: 'rgba(0,188,212,0.25)',  bg: 'linear-gradient(135deg, rgba(0,188,212,0.10) 0%, #111120 65%)' },
  THEME_CRYPTO:  { color: '#F59E0B', border: 'rgba(245,158,11,0.2)',  bg: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, #111120 65%)' },
}

const ALL_THEMES = mockState.theme_baskets

function SmartStackCarousel({ onLaunch, onThemeDetail }) {
  return (
    <div style={s.hScroll}>
      {ALL_THEMES.map(t => {
        const tc = THEME_COLORS[t.theme_id] || THEME_COLORS.THEME_AI
        return (
          <div
            key={t.theme_id}
            style={{ ...s.pillCard, background: tc.bg, border: `1px solid ${tc.border}`, borderLeft: `3px solid ${tc.color}` }}
            onClick={() => onThemeDetail?.(t.theme_tag)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={s.pillName}>{t.theme_name}</span>
              <span style={{ ...s.pillPerf, color: '#4ade80' }}>+{t.perf_7d}%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {t.tickers.map(tk => (
                  <span key={tk} style={{
                    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
                    color: '#FFFFFF', background: `${tc.color}22`,
                    border: `1px solid ${tc.color}55`,
                    borderRadius: 999, padding: '2px 7px',
                  }}>{tk}</span>
                ))}
              </div>
              <span
                style={{ ...s.pillCTA, color: tc.color, flexShrink: 0, marginLeft: 8 }}
                onClick={e => { e.stopPropagation(); onLaunch?.(t.theme_tag) }}
              >
                Execute →
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Stocks toggle ────────────────────────────────────────────────────────────

function StocksToggle({ active, onChange }) {
  return (
    <div style={s.toggle}>
      {['buy', 'sell'].map(tab => (
        <button
          key={tab}
          style={{
            ...s.toggleTab,
            ...(active === tab ? s.toggleTabActive : s.toggleTabInactive),
          }}
          onClick={() => onChange(tab)}
        >
          {tab === 'buy' ? 'Buy' : 'Sell'}
        </button>
      ))}
    </div>
  )
}

// ─── Buy view: watching row ───────────────────────────────────────────────────

function BuyRow({ stock }) {
  const dol = stock.dollarChange ?? (stock.price * stock.pctChange / 100)
  return (
    <div style={s.row}>
      <TickerLogo ticker={stock.ticker} />
      <div style={s.rowMeta}>
        <div style={s.rowNameLine}>
          <span style={s.rowTicker}>{stock.ticker}</span>
          <span style={s.rowDot}> · </span>
          <span style={s.rowName}>{stock.name}</span>
        </div>
        <ChangeLabel pctChange={stock.pctChange} dollarChange={dol} />
      </div>
      <div style={s.rowRight}>
        <span style={s.rowPrice}>${stock.price.toFixed(2)}</span>
        {stock.weight_pct != null && (
          <span style={s.rowWeight}>{stock.weight_pct.toFixed(1)}%</span>
        )}
      </div>
    </div>
  )
}

// ─── Sell view: queued holding row ────────────────────────────────────────────

function SellHoldingRow({ holding }) {
  const dollarChange = holding.value_usd * holding.pct_change_today / 100
  return (
    <div style={s.row}>
      <TickerLogo ticker={holding.ticker} />
      <div style={s.rowMeta}>
        <div style={s.rowNameLine}>
          <span style={s.rowTicker}>{holding.ticker}</span>
          <span style={s.rowDot}> · </span>
          <span style={s.rowName}>{holding.name}</span>
        </div>
        <ChangeLabel pctChange={holding.pct_change_today} dollarChange={dollarChange} />
      </div>
      <div style={s.rowRight}>
        <span style={s.rowPrice}>${Math.round(holding.value_usd).toLocaleString()}</span>
        <span style={s.rowWeight}>{holding.weight_pct.toFixed(1)}%</span>
      </div>
    </div>
  )
}

// ─── BasketScreen ─────────────────────────────────────────────────────────────

export default function BasketScreen({ onLaunchTradeStack, onThemeDetail }) {
  const { buyThemes, buyStocks, sellQueue } = useBasket()
  const { liveHoldings }                   = useLivePortfolio()

  const [stocksTab, setStocksTab] = useState('buy')

  const queuedHoldings = liveHoldings.filter(h => sellQueue.has(h.ticker))

  const showCta = buyStocks.length > 0 || sellQueue.size > 0

  const footerSubtext = stocksTab === 'buy'
    ? `${buyStocks.length} stock${buyStocks.length !== 1 ? 's' : ''} · buying`
    : `${queuedHoldings.length} position${queuedHoldings.length !== 1 ? 's' : ''} queued · selling`

  return (
    <div style={s.screen}>

      {/* Header */}
      <div style={s.header}>
        <span style={s.headerTitle}>Basket</span>
      </div>

      {/* ── Section 1: Smart Stack ── */}
      <div style={{ padding: '0 16px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ ...s.sectionLabel, padding: 0 }}>THEMES</span>
          <span style={s.stackCount}>{ALL_THEMES.length} themes</span>
        </div>
        <SmartStackCarousel onLaunch={onLaunchTradeStack} onThemeDetail={onThemeDetail} />
      </div>

      <Divider />

      {/* ── Section 2: Stocks ── */}
      <div style={s.stocksHeader}>
        <p style={s.sectionLabel}>STOCKS</p>
        <StocksToggle active={stocksTab} onChange={setStocksTab} />
      </div>

      <div style={s.sectionBody}>
        {stocksTab === 'buy' ? (
          buyStocks.length > 0
            ? buyStocks.map(stk => <BuyRow key={stk.ticker} stock={stk} />)
            : (
              <div style={s.emptyState}>
                <p style={s.emptyTitle}>No stocks in your buy queue</p>
                <p style={s.emptyHint}>Add stocks from your Portfolio or Market</p>
              </div>
            )
        ) : (
          queuedHoldings.length > 0
            ? queuedHoldings.map(h => (
                <SellHoldingRow key={h.ticker} holding={h} />
              ))
            : (
              <div style={s.emptyState}>
                <p style={s.emptyTitle}>No positions queued for sale</p>
                <p style={s.emptyHint}>Tap a holding in Portfolio to add</p>
              </div>
            )
        )}
      </div>

      {/* ── Sticky footer ── */}
      {showCta && (
        <div style={s.footer}>
          <button style={s.ctaBuy} onClick={onLaunchTradeStack}>
            Start executing&nbsp;&nbsp;»
          </button>
        </div>
      )}

    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  screen: {
    background: '#0A0A0A',
    minHeight: '100%',
    paddingBottom: 170,
  },

  // ── Header ───
  header: {
    padding: '72px 16px 8px',
  },
  headerTitle: {
    fontFamily: 'var(--font-headline)',
    fontSize: 30,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.6px',
  },

  // ── Section chrome ───
  sectionLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 600,
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.09em',
    margin: 0,
    padding: '16px 16px 8px',
  },
  sectionBody: {},
  emptySectionNote: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    color: '#D1D5DB',
    margin: 0,
    padding: '4px 16px 16px',
  },
  emptyState: {
    padding: '28px 16px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#D1D5DB',
    margin: 0,
    textAlign: 'center',
  },
  emptyHint: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 400,
    color: '#D1D5DB',
    margin: 0,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    background: 'rgba(255,255,255,0.06)',
    margin: '4px 0',
  },

  // ── Smart Stack header ───
  stackCount: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 600,
    color: '#6600FF',
    letterSpacing: '0.04em',
  },

  hScroll: {
    display: 'flex',
    flexDirection: 'row',
    overflowX: 'auto',
    gap: 10,
    paddingRight: 16,
    paddingBottom: 8,
    scrollSnapType: 'x mandatory',
    scrollbarWidth: 'none',
    WebkitOverflowScrolling: 'touch',
  },
  pillCard: {
    flexShrink: 0,
    width: '70%',
    scrollSnapAlign: 'start',
    borderRadius: 14,
    padding: 14,
    cursor: 'pointer',
    boxSizing: 'border-box',
  },
  pillName:   { fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700, color: '#fff' },
  pillPerf:   { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700 },
  pillThesis: { fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', margin: '0 0 10px', lineHeight: 1.4 },
  pillCTA:    { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, cursor: 'pointer' },

  // ── Stocks section header ───
  stocksHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 16,
  },

  // ── Segmented toggle ───
  toggle: {
    display: 'flex',
    background: 'rgba(255,255,255,0.07)',
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  toggleTab: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 600,
    border: 'none',
    borderRadius: 999,
    padding: '5px 14px',
    cursor: 'pointer',
    letterSpacing: '0.01em',
    transition: 'background 0.15s, color 0.15s',
  },
  toggleTabActive: {
    background: '#FFFFFF',
    color: '#0A0A0A',
    boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
  },
  toggleTabInactive: {
    background: 'transparent',
    color: '#D1D5DB',
  },

  // ── Stock rows ───
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '13px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: '#1E1E1E',
    flexShrink: 0,
    display: 'block',
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeLabel: {
    fontFamily: 'var(--font)',
    fontSize: 9,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '0.02em',
  },
  rowMeta: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  rowNameLine: {
    display: 'flex',
    alignItems: 'baseline',
    flexWrap: 'wrap',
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
    margin: '0 3px',
    flexShrink: 0,
  },
  rowName: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    color: '#D1D5DB',
  },
  changeLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
  },
  freedLabel: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
    color: 'rgba(255,80,60,0.75)',
  },
  rowRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 5,
    flexShrink: 0,
  },
  rowPrice: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  rowWeight: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    color: '#D1D5DB',
  },

  // ── Footer ───
  footer: {
    position: 'fixed',
    bottom: '86px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'calc(100% - 32px)',
    maxWidth: '361px',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
  },
  ctaBuy: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '16px 20px',
    background: 'linear-gradient(180deg, #6600FF 0%, #4800DD 100%)',
    color: '#FFFFFF',
    fontFamily: 'var(--font)',
    fontSize: 16,
    fontWeight: 700,
    border: 'none',
    borderRadius: 999,
    cursor: 'pointer',
    letterSpacing: '0.01em',
    boxShadow: '0 4px 20px rgba(85,0,255,0.35)',
  },
  ctaSell: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '15px 20px',
    background: 'rgba(255,59,48,0.15)',
    color: '#FF6B5B',
    fontFamily: 'var(--font)',
    fontSize: 16,
    fontWeight: 700,
    border: '1px solid rgba(255,59,48,0.3)',
    borderRadius: 999,
    cursor: 'pointer',
    letterSpacing: '0.01em',
  },
  footerSub: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 500,
    color: '#D1D5DB',
    margin: 0,
    textAlign: 'center',
  },
  footerHint: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#D1D5DB',
    margin: 0,
    textAlign: 'center',
  },
}
