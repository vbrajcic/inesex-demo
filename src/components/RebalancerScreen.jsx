import { useState, useRef } from 'react'
import mockState from '../data/mockState'
import { usePortfolio, useLivePortfolio } from '../context/PortfolioContext'
import LockGreyOpen     from '../assets/LockGreyOpen.svg'
import LockPurpleClosed from '../assets/LockPurpleClosed.svg'
import PiggyBank        from '../assets/PiggyBank.svg'
import CashDeploySheet  from './CashDeploySheet'

const { memory } = mockState

const REBALANCE_FLOOR  = 1.0
const GLOBAL_RANGE_MIN  = 5
const GLOBAL_RANGE_MAX  = 20
const GLOBAL_RANGE_STEP = 5

const TICKER_NAMES = {
  NVDA: 'NVIDIA',     MSFT: 'Microsoft',  AMD:  'AMD',
  SMCI: 'Super Micro',VTI:  'Vanguard ETF',IBIT: 'iShares BTC',
  AAPL: 'Apple',      CASH: 'Uninvested Cash',
  PLTR: 'Palantir',   LMT:  'Lockheed Martin', RTX: 'RTX Corp.',
  AMZN: 'Amazon',     GOOGL:'Alphabet',   META: 'Meta',
  TSLA: 'Tesla',      COIN: 'Coinbase',   MSTR: 'Strategy',
}

const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ed1c24',
  SMCI: '#0066cc', IBIT: '#f7931a', VTI: '#cc0000',
  AAPL: '#555555', CASH: '#2A2A2A', PLTR: '#1a1a2e',
  LMT:  '#003087', RTX:  '#cc0000', AMZN: '#ff9900',
  GOOGL:'#4285f4', META: '#0866ff', TSLA: '#cc0000',
  COIN: '#0052ff',   MSTR: '#ff6b00',
}

const CUSTOM_LOGOS = {
  MSTR: 'https://images.contentstack.io/v3/assets/bltb564490bc5201f31/blte8d867f76a689f4e/microstrategy-m-icon.svg',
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
  MSTR:  'strategy.com',
  AMZN:  'amazon.com',
  GOOGL: 'google.com',
  META:  'meta.com',
  TSLA:  'tesla.com',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const TV_NAMES = {
  NVDA: 'nvidia',   MSFT: 'microsoft',       AMD:  'amd',
  SMCI: 'super-micro-computer',              IBIT: 'ishares-bitcoin-trust',
  VTI:  'vanguard-total-stock-market',       AAPL: 'apple',
  AMZN: 'amazon',   GOOGL:'alphabet',        META: 'meta-platforms',
  TSLA: 'tesla',    COIN: 'coinbase',
}

// Curated search list for prototype
const SEARCHABLE_TICKERS = [
  { ticker: 'PLTR', name: 'Palantir Technologies',   sector: 'Technology' },
  { ticker: 'LMT',  name: 'Lockheed Martin',          sector: 'Defence' },
  { ticker: 'RTX',  name: 'RTX Corp.',                sector: 'Defence' },
  { ticker: 'AMZN', name: 'Amazon',                   sector: 'Technology' },
  { ticker: 'GOOGL',name: 'Alphabet',                 sector: 'Technology' },
  { ticker: 'META', name: 'Meta Platforms',           sector: 'Technology' },
  { ticker: 'TSLA', name: 'Tesla',                    sector: 'EV / Tech' },
  { ticker: 'COIN', name: 'Coinbase',                 sector: 'Crypto' },
]

// ─── BackArrow ────────────────────────────────────────────────────────────────

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M15 19L8 12L15 5" stroke="#FFFFFF" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── TickerLogo ───────────────────────────────────────────────────────────────

function TickerBadge({ ticker }) {
  return (
    <div style={{ ...s.logoFallback, background: BADGE_COLORS[ticker] || '#2A2A2A' }}>
      <span style={s.badgeLabel}>{ticker.length <= 4 ? ticker : ticker.slice(0, 3)}</span>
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

  if (ticker === 'CASH') {
    return <img src={PiggyBank} alt="Cash" style={{ width: 32, height: 32, display: 'block' }} />
  }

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
        src={CUSTOM_LOGOS[ticker] || `https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
        alt={ticker}
        style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
        onError={() => setFailed(true)}
      />
    </div>
  )
}

// ─── ManualModeBanner ─────────────────────────────────────────────────────────

function ManualModeBanner({ nvdaPct, onDismiss }) {
  const message = nvdaPct >= 20
    ? `NVDA is your largest position at ${nvdaPct.toFixed(1)}% of your portfolio — up from 18% at your last rebalance. AI Infrastructure has been the strongest performer this week.`
    : null
  if (!message) return null
  return (
    <div style={s.agentCard}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1 }}>
          <span style={s.agentDot} />
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: '#6500FF', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 4px' }}>YOUR LARGEST POSITION HAS GROWN</p>
            <p style={s.agentCardText}>{message}</p>
          </div>
        </div>
        <button style={s.dismissBtn} onClick={onDismiss}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 2L12 12M12 2L2 12" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ─── SuggestedModeThesisNote ──────────────────────────────────────────────────

function SuggestedModeThesisNote({ thesis }) {
  return (
    <div style={s.thesisNote}>
      <span style={s.thesisDot} />
      <div style={{ flex: 1 }}>
        <p style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: '#6500FF', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 4px' }}>SUGGESTED REBALANCE</p>
        <p style={s.thesisText}>{thesis}</p>
      </div>
    </div>
  )
}

// ─── SortDropdown ─────────────────────────────────────────────────────────────

const RB_SORT_OPTIONS = ['Value', 'P/L: High to Low', 'P/L: Low to High']

function sortHoldings(holdings, sort) {
  return [...holdings].sort((a, b) => {
    if (a.ticker === 'CASH') return 1
    if (b.ticker === 'CASH') return -1
    if (sort === 'P/L: High to Low') return (b.unrealised_pnl_pct || 0) - (a.unrealised_pnl_pct || 0)
    if (sort === 'P/L: Low to High') return (a.unrealised_pnl_pct || 0) - (b.unrealised_pnl_pct || 0)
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
          <div style={s.sortBackdrop} onClick={() => setOpen(false)} />
          <div style={s.sortMenu}>
            {RB_SORT_OPTIONS.map(o => (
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

// ─── CashSummaryRow ───────────────────────────────────────────────────────────

function CashSummaryRow({ livePortfolio, onDeploy }) {
  const cashUsd = livePortfolio.uninvested_cash_usd
  const cashPct = livePortfolio.cash_pct
  return (
    <>
      <div style={s.cashDivider} />
      <div style={s.cashSummaryRow}>
        <img src={PiggyBank} alt="Cash" style={{ width: 32, height: 32, display: 'block', flexShrink: 0 }} />
        <div style={s.cashSummaryMeta}>
          <span style={s.cashSummaryLabel}>Uninvested Cash</span>
          <button style={s.cashDeployLink} onClick={onDeploy}>Deploy capital →</button>
        </div>
        <div style={s.cashSummaryRight}>
          <span style={s.cashSummaryValue}>
            ${cashUsd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </span>
          <span style={s.cashSummaryPct}>{cashPct.toFixed(1)}%</span>
        </div>
      </div>
    </>
  )
}

// ─── ControlsRow ─────────────────────────────────────────────────────────────

function ControlsRow({ range, onRangeChange, sort, setSort }) {
  return (
    <div style={s.controlsRow}>
      <div style={s.rangeLeft}>
        <span style={s.globalRangeLabel}>Adjustment Range</span>
        <div style={s.rangeValueGroup}>
          <span style={s.globalRangeValue}>±{range}%</span>
          <button style={{ ...s.rangeBtn, opacity: range <= GLOBAL_RANGE_MIN ? 0.3 : 1 }}
            disabled={range <= GLOBAL_RANGE_MIN}
            onClick={() => onRangeChange(-GLOBAL_RANGE_STEP)}>−</button>
          <button style={{ ...s.rangeBtn, opacity: range >= GLOBAL_RANGE_MAX ? 0.3 : 1 }}
            disabled={range >= GLOBAL_RANGE_MAX}
            onClick={() => onRangeChange(+GLOBAL_RANGE_STEP)}>+</button>
        </div>
      </div>
      <SortDropdown sort={sort} setSort={setSort} />
    </div>
  )
}

// ─── CustomSlider ─────────────────────────────────────────────────────────────
// Matches original visual exactly (16px thumb, 3px track, #6500FF + dark border).
// Uses window-level pointermove/pointerup so release is always caught regardless
// of where the pointer lands when lifted.

const THUMB_R = 8  // px — half of 16px thumb (matches original)

function CustomSlider({ value, min, max, onChange, onDone, locked, centerValue = null }) {
  const trackRef  = useRef(null)
  const dragging  = useRef(false)
  // Always-current refs so window listeners never capture stale props
  const onChangeRef = useRef(onChange)
  const onDoneRef   = useRef(onDone)
  onChangeRef.current = onChange
  onDoneRef.current   = onDone

  const range = max - min
  const pct   = range > 0 ? Math.max(0, Math.min(100, ((value - min) / range) * 100)) : 0

  // Offset compensates for thumb radius so thumb edge flush-hits track ends.
  // At pct=0: left = 8px (thumb left edge = track left edge)
  // At pct=100: left = calc(100% - 8px) (thumb right edge = track right edge)
  const thumbOffset = (1 - pct / 50) * THUMB_R
  const thumbLeft   = `calc(${pct}% + ${thumbOffset}px)`

  const fillOriginPct = centerValue != null && range > 0
    ? Math.max(0, Math.min(100, ((centerValue - min) / range) * 100))
    : 50
  const lo = Math.min(fillOriginPct, pct)
  const hi = Math.max(fillOriginPct, pct)
  const isActive  = Math.abs(pct - fillOriginPct) > 0.5
  const grey      = locked ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)'
  const fillColor = locked ? 'rgba(101,0,255,0.35)' : '#5500FF'
  const trackBg   = isActive
    ? `linear-gradient(to right, ${grey} ${lo}%, ${fillColor} ${lo}%, ${fillColor} ${hi}%, ${grey} ${hi}%)`
    : grey

  function valueFromClientX(clientX) {
    const rect = trackRef.current.getBoundingClientRect()
    const raw  = (clientX - rect.left) / rect.width
    return min + Math.max(0, Math.min(1, raw)) * range
  }

  function onPointerDown(e) {
    if (locked) return
    dragging.current = true
    onChangeRef.current(valueFromClientX(e.clientX))

    function onMove(ev) {
      if (!dragging.current) return
      onChangeRef.current(valueFromClientX(ev.clientX))
    }
    function onUp() {
      dragging.current = false
      onDoneRef.current?.()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div
      ref={trackRef}
      style={{ flex: 1, position: 'relative', height: 20, cursor: locked ? 'not-allowed' : 'pointer', userSelect: 'none' }}
      onPointerDown={onPointerDown}
    >
      {/* Track */}
      <div style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: 0, right: 0, height: 3, borderRadius: 999, background: trackBg }} />
      {/* Centre tick — at initWeight position within the slider range */}
      <div style={{ position: 'absolute', top: '50%', left: `${fillOriginPct}%`, transform: 'translate(-50%, -50%)', width: 1, height: 10, background: 'rgba(255,255,255,0.6)', pointerEvents: 'none' }} />
      {/* Thumb */}
      <div style={{
        position: 'absolute', top: '50%', left: thumbLeft,
        transform: 'translate(-50%, -50%)',
        width: THUMB_R * 2, height: THUMB_R * 2, borderRadius: '50%',
        background: locked ? 'rgba(101,0,255,0.5)' : '#6500FF',
        border: '2px solid #0A0A0A',
        boxShadow: '0 0 0 1.25px #5500FF',
        boxSizing: 'border-box',
        pointerEvents: 'none',
      }} />
    </div>
  )
}

// ─── HoldingRow (existing — unchanged) ───────────────────────────────────────

function HoldingRow({ holding, initWeight, offset, range, locked, totalValue, onOffsetChange, onToggleLock, onRelease }) {
  const { ticker, value_usd, current_price, avg_cost, shares } = holding

  const targetPct = initWeight + offset
  const gainUsd   = (current_price - avg_cost) * shares
  const gainPct   = ((current_price - avg_cost) / avg_cost) * 100
  const gainPos   = gainUsd >= 0
  const gainSign  = gainPos ? '+' : ''
  const gainColor = gainPos ? '#00C896' : '#FF3B30'

  const minWeight = Math.max(REBALANCE_FLOOR, initWeight - range)
  const maxWeight = initWeight + range

  return (
    <div style={s.rowWrap}>
      <div style={s.rowTop}>
        <TickerLogo ticker={ticker} />
        <div style={s.rowLeft}>
          <div style={s.rowMeta}>
            <span style={s.rowTicker}>{ticker}</span>
            <span style={s.rowDot}> · </span>
            <span style={s.rowName}>{TICKER_NAMES[ticker] || ticker}</span>
          </div>
          <span style={{ ...s.rowGain, color: gainColor }}>
            {gainSign}${Math.abs(gainUsd).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            {' · '}{gainSign}{gainPct.toFixed(1)}%
          </span>
        </div>
        <div style={s.rowRight}>
          <div style={s.valueWeightCol}>
            <span style={s.rowValue}>
              ${((targetPct / 100) * totalValue).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <span style={s.rowWeight}>
              {`${targetPct.toFixed(1)}%`}
            </span>
          </div>
          <button style={s.lockBtn} onClick={() => onToggleLock(ticker)}>
            <img
              src={locked ? LockPurpleClosed : LockGreyOpen}
              alt={locked ? 'locked' : 'unlocked'}
              style={{ width: 20, height: 20, filter: locked ? 'none' : 'brightness(0) invert(1)' }}
            />
          </button>
        </div>
      </div>
      <div style={s.sliderRow}>
        <span style={{ ...s.sliderLabel, opacity: locked ? 0.4 : 1 }}>{minWeight.toFixed(1)}%</span>
        {/* Symmetric offset coords: value=0 at init weight → thumb always centered at start */}
        <CustomSlider
          value={offset}
          min={-range}
          max={range}
          centerValue={0}
          locked={locked}
          onChange={v => onOffsetChange(ticker, v)}
          onDone={() => onRelease(ticker)}
        />
        <span style={{ ...s.sliderLabel, opacity: locked ? 0.4 : 1 }}>{maxWeight.toFixed(1)}%</span>
      </div>
    </div>
  )
}

// ─── NewPositionRow — added positions start at 0%, no floor ──────────────────

function NewPositionRow({ ticker, targetPct, totalPortfolio, locked, equalWeight, initialWeight, globalRange, onTargetChange, onToggleLock, onRemove, onRelease }) {
  const name    = TICKER_NAMES[ticker] || ticker
  const center  = initialWeight ?? 5
  // Symmetric offset coords — same pattern as HoldingRow.
  // offset=0 → thumb centered; actual weight = clamp(center + offset, 0, center+range)
  const offset  = targetPct - center
  const minLabel = Math.max(0, center - globalRange)
  const maxLabel = center + globalRange
  const targetUSD = (targetPct / 100) * totalPortfolio

  return (
    <div style={s.rowWrap}>
      <div style={s.rowTop}>
        <TickerLogo ticker={ticker} />
        <div style={s.rowLeft}>
          <div style={s.rowMeta}>
            <span style={s.rowTicker}>{ticker}</span>
            <span style={s.rowDot}> · </span>
            <span style={s.rowName}>{name}</span>
          </div>
          <span style={{ ...s.rowGain, color: '#D1D5DB' }}>New position</span>
        </div>
        <div style={s.rowRight}>
          <div style={s.valueWeightCol}>
            <span style={s.rowValue}>
              ${targetUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <span style={s.rowWeight}>{targetPct.toFixed(1)}%</span>
          </div>
          <button style={s.lockBtn} onClick={() => onToggleLock(ticker)}>
            <img
              src={locked ? LockPurpleClosed : LockGreyOpen}
              alt={locked ? 'locked' : 'unlocked'}
              style={{ width: 20, height: 20, filter: locked ? 'none' : 'brightness(0) invert(1)' }}
            />
          </button>
        </div>
      </div>
      <div style={s.sliderRow}>
        <span style={{ ...s.sliderLabel, opacity: locked ? 0.4 : 1 }}>{minLabel.toFixed(1)}%</span>
        <CustomSlider
          value={offset}
          min={-globalRange}
          max={globalRange}
          centerValue={0}
          locked={locked}
          onChange={v => onTargetChange(ticker, Math.max(REBALANCE_FLOOR, center + v))}
          onDone={() => onRelease?.(ticker)}
        />
        <span style={{ ...s.sliderLabel, opacity: locked ? 0.4 : 1 }}>{maxLabel.toFixed(1)}%</span>
      </div>
    </div>
  )
}

// ─── AddPositionRow — tappable row to open search sheet ──────────────────────

function AddPositionRow({ onTap }) {
  return (
    <div style={s.addPositionRow} onClick={onTap}>
      <div style={s.addPositionIcon}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 2V14M2 8H14" stroke="#6500FF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <span style={s.addPositionLabel}>Add position</span>
      <span style={s.addPositionArrow}>→</span>
    </div>
  )
}

// ─── AddPositionSheet — bottom sheet with search ──────────────────────────────

function AddPositionSheet({ existingTickers, onAdd, onClose }) {
  const [query, setQuery] = useState('')

  const filtered = SEARCHABLE_TICKERS.filter(t =>
    !existingTickers.includes(t.ticker) &&
    (t.ticker.toLowerCase().includes(query.toLowerCase()) ||
     t.name.toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 120 }} onClick={onClose} />
      <div style={s.searchSheet}>
        <div style={{ width: 36, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.15)', margin: '0 auto 16px' }} />
        <p style={{ fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: '0 0 14px' }}>
          Add to rebalance
        </p>

        {/* Search input */}
        <div style={s.searchInputWrap}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="7" r="5" stroke="#D1D5DB" strokeWidth="1.5" />
            <path d="M11 11L14 14" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            placeholder="Search ticker or name..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={s.searchInput}
          />
          {query.length > 0 && (
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
              onClick={() => setQuery('')}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 2L12 12M12 2L2 12" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        {/* Results */}
        <div style={{ marginTop: 8, maxHeight: 280, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <p style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', textAlign: 'center', padding: '24px 0' }}>
              No results for "{query}"
            </p>
          ) : (
            filtered.map(item => (
              <div key={item.ticker} style={s.searchResult} onClick={() => { onAdd(item.ticker); onClose() }}>
                <TickerLogo ticker={item.ticker} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>{item.ticker}</span>
                    <span style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font)', fontSize: 11, color: '#D1D5DB' }}>{item.sector}</span>
                </div>
                <span style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#6500FF', flexShrink: 0 }}>Add →</span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}

// ─── Shared redistribution engine ────────────────────────────────────────────
// Moves `changedTicker` to `newVal`; distributes the delta across every other
// unlocked non-CASH position proportionally, respecting a 1% floor on all of
// them, with leftover cascading until absorbed.  Returns new targets that sum
// to exactly 100, or null if redistribution is impossible.

function redistributeProportional(targets, changedTicker, newVal, locked) {
  const pool = Object.keys(targets).filter(
    t => t !== changedTicker && t !== 'CASH' && !locked[t]
  )
  if (pool.length === 0) return null

  const clampedNew  = Math.max(REBALANCE_FLOOR, newVal)
  const actualDelta = clampedNew - targets[changedTicker]
  const next        = { ...targets, [changedTicker]: clampedNew }

  let toDistribute = -actualDelta
  let candidates   = [...pool]

  // Cascade loop — any position that hits the floor sheds its leftover
  while (Math.abs(toDistribute) > 0.001 && candidates.length > 0) {
    const poolWeight = candidates.reduce((s, t) => s + next[t], 0)
    if (poolWeight <= 0) break
    let leftover = 0
    const nextCandidates = []
    for (const t of candidates) {
      const share    = (next[t] / poolWeight) * toDistribute
      const proposed = next[t] + share
      if (proposed < REBALANCE_FLOOR) {
        leftover += proposed - REBALANCE_FLOOR
        next[t]   = REBALANCE_FLOOR
      } else {
        next[t] = proposed
        nextCandidates.push(t)
      }
    }
    toDistribute = leftover
    candidates   = nextCandidates
  }

  // Fix any floating-point drift so total is exactly 100
  const total = Object.values(next).reduce((s, v) => s + v, 0)
  const diff  = parseFloat((100 - total).toFixed(8))
  if (Math.abs(diff) > 0.0001) {
    const eligible = [...pool, changedTicker].filter(t => next[t] > REBALANCE_FLOOR + 0.001)
    if (eligible.length > 0) {
      const largest = eligible.reduce((a, b) => next[a] >= next[b] ? a : b)
      next[largest] = Math.max(REBALANCE_FLOOR, next[largest] + diff)
    }
  }
  return next
}

// ─── RebalancerScreen ────────────────────────────────────────────────────────

export default function RebalancerScreen({
  mode = 'manual',
  suggestion = null,
  onBack,
  onSchedule,
  onExplore,
  deployHandlers,
}) {
  const { executeRebalance } = usePortfolio()
  const { liveHoldings, livePortfolio } = useLivePortfolio()

  const cashHolding = {
    ticker: 'CASH', name: 'Uninvested Cash',
    weight_pct: livePortfolio.cash_pct, value_usd: livePortfolio.uninvested_cash_usd,
    pct_change_today: 0, unrealised_pnl_pct: 0,
  }
  const allHoldings = [...liveHoldings, cashHolding]

  const [targets, setTargets] = useState(() => {
    if (mode === 'suggested' && suggestion?.targets) {
      const base   = Object.fromEntries(allHoldings.map(h => [h.ticker, h.weight_pct]))
      const merged = { ...base, ...suggestion.targets }
      const total  = Object.values(merged).reduce((s, v) => s + v, 0)
      return Object.fromEntries(Object.entries(merged).map(([k, v]) => [k, (v / total) * 100]))
    }
    const raw   = Object.fromEntries(allHoldings.map(h => [h.ticker, h.weight_pct]))
    const total = Object.values(raw).reduce((s, v) => s + v, 0)
    return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, (v / total) * 100]))
  })

  const [sort,            setSort]           = useState('Value')
  const [showDeploySheet, setShowDeploySheet] = useState(false)
  const [globalRange,     setGlobalRange]    = useState(5)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [newPositions, setNewPositions] = useState(() => {
    if (mode === 'suggested' && suggestion?.newPositions?.length) {
      return suggestion.newPositions
    }
    return []
  })

  const [newPositionInitialWeights, setNewPositionInitialWeights] = useState(() => {
    if (mode === 'suggested' && suggestion?.newPositions?.length) {
      return Object.fromEntries(suggestion.newPositions.map(t => [t, 5]))
    }
    return {}
  })
  const [showAddSheet,    setShowAddSheet]   = useState(false)

  const [initWeights] = useState(() =>
    Object.fromEntries(allHoldings.map(h => [h.ticker, h.weight_pct]))
  )
  const [locked, setLocked] = useState(() => {
    const base = Object.fromEntries(allHoldings.map(h => [h.ticker, h.ticker === 'CASH']))
    if (mode === 'suggested' && suggestion?.newPositions?.length) {
      for (const t of suggestion.newPositions) {
        base[t] = false
      }
    }
    return base
  })

  const nvdaHolding  = liveHoldings.find(h => h.ticker === 'NVDA')
  const nvdaPct      = nvdaHolding?.weight_pct || 0
  const showBanner   = mode === 'manual' && !bannerDismissed && nvdaPct >= 20
  const totalValue   = livePortfolio.total_value_usd
  const equityCount  = allHoldings.filter(h => h.ticker !== 'CASH').length + newPositions.length
  const equalWeight  = equityCount > 0 ? parseFloat((100 / equityCount).toFixed(4)) : 10
  const isSuggested  = mode === 'suggested'
  const thesis       = suggestion?.thesis || mockState.rebalancer.impact_summary

  // ── Existing-holding slider moved ──────────────────────────────────────────
  function handleOffsetChange(ticker, rawOffset) {
    if (locked[ticker]) return
    const originalPct = initWeights[ticker] || 0
    const clamped     = Math.max(-globalRange, Math.min(globalRange, rawOffset))
    const newTarget   = Math.max(REBALANCE_FLOOR, originalPct + clamped)
    setTargets(prev => {
      const next = redistributeProportional(prev, ticker, newTarget, locked)
      if (!next) return prev
      return next
    })
  }

  // ── New-position slider moved ──────────────────────────────────────────────
  // Uses the same shared engine — the only difference is the value comes from
  // the NewPositionRow slider directly rather than being computed from an offset.
  // New positions can reach 0% — when they do, auto-remove the position.
  function handleNewPositionChange(ticker, newPct) {
    const clamped = Math.max(0, newPct)
    if (clamped === 0) {
      handleRemoveNewPosition(ticker)
      return
    }
    setTargets(prev => {
      const next = redistributeProportional(prev, ticker, clamped, locked)
      if (!next) return { ...prev, [ticker]: clamped }
      return next
    })
  }

  // ── Add new position ────────────────────────────────────────────────────────
  const NEW_POSITION_WEIGHT = 5

  function handleAddNewPosition(ticker) {
    const updatedNewPositions = [...newPositions, ticker]

    setNewPositions(updatedNewPositions)
    setLocked(prev => ({ ...prev, [ticker]: false }))
    setNewPositionInitialWeights(prev => ({ ...prev, [ticker]: NEW_POSITION_WEIGHT }))
    setTargets(prev => {
      const next = { ...prev }

      // Existing unlocked holdings fund the 5% proportionally
      const pool = Object.keys(next).filter(
        t => t !== 'CASH' && !updatedNewPositions.includes(t) && !locked[t]
      )
      const poolTotal = pool.reduce((s, t) => s + next[t], 0)
      if (poolTotal > 0) {
        for (const t of pool) {
          next[t] = Math.max(REBALANCE_FLOOR, next[t] - (next[t] / poolTotal) * NEW_POSITION_WEIGHT)
        }
      }

      // New position starts at exactly 5%
      next[ticker] = NEW_POSITION_WEIGHT

      // Rounding correction on largest existing holding
      const total = Object.values(next).reduce((s, v) => s + v, 0)
      const diff = parseFloat((100 - total).toFixed(8))
      if (Math.abs(diff) > 0.0001 && pool.length > 0) {
        const largest = pool.reduce((a, b) => next[a] >= next[b] ? a : b)
        next[largest] = Math.max(REBALANCE_FLOOR, next[largest] + diff)
      }

      return next
    })
  }

  // ── Remove new position, return weight to existing holdings ────────────────
  function handleRemoveNewPosition(ticker) {
    const updatedNewPositions = newPositions.filter(t => t !== ticker)

    setNewPositions(updatedNewPositions)
    setLocked(prev => { const n = { ...prev }; delete n[ticker]; return n })
    setNewPositionInitialWeights(prev => { const n = { ...prev }; delete n[ticker]; return n })
    setTargets(prev => {
      const removedWeight = prev[ticker] ?? 0
      const next = { ...prev }
      delete next[ticker]

      // Return removed weight proportionally to unlocked existing holdings only
      const pool = Object.keys(next).filter(
        t => t !== 'CASH' && !updatedNewPositions.includes(t) && !locked[t]
      )
      const poolTotal = pool.reduce((s, t) => s + next[t], 0)

      if (poolTotal > 0 && removedWeight > 0) {
        for (const t of pool) {
          next[t] += (next[t] / poolTotal) * removedWeight
        }
      }

      // Equalise remaining new positions among themselves
      if (updatedNewPositions.length > 0) {
        const remainingNewTotal = updatedNewPositions.reduce((s, t) => s + next[t], 0)
        const equalWeight = remainingNewTotal / updatedNewPositions.length
        for (const t of updatedNewPositions) {
          next[t] = equalWeight
        }
      }

      // Rounding correction on largest existing holding
      const total = Object.values(next).reduce((s, v) => s + v, 0)
      const diff = parseFloat((100 - total).toFixed(8))
      if (Math.abs(diff) > 0.0001 && pool.length > 0) {
        const largest = pool.reduce((a, b) => next[a] >= next[b] ? a : b)
        next[largest] = Math.max(REBALANCE_FLOOR, next[largest] + diff)
      }

      maybeExpandRange(next)
      return next
    })
  }

  function handleGlobalRangeChange(delta) {
    setGlobalRange(prev => Math.max(GLOBAL_RANGE_MIN, Math.min(GLOBAL_RANGE_MAX, prev + delta)))
  }

  function handleToggleLock(ticker) {
    setLocked(prev => ({ ...prev, [ticker]: !prev[ticker] }))
  }

  function handleRelease(ticker) {
    const isNewPos      = newPositions.includes(ticker)
    const centreWeight  = isNewPos
      ? (newPositionInitialWeights[ticker] ?? 0)
      : (initWeights[ticker] ?? 0)
    const currentTarget = targets[ticker] ?? centreWeight
    if (Math.abs(currentTarget - centreWeight) > 0.5) return

    setTargets(prev => {
      const next = { ...prev }

      // Reset unlocked new positions to their stored initial weights
      for (const t of newPositions) {
        if (!locked[t]) next[t] = newPositionInitialWeights[t] ?? prev[t] ?? 0
      }

      // Fixed weight: CASH + every locked ticker (existing or new)
      const fixedSum       = Object.keys(next).reduce((s, t) => s + (t === 'CASH' || locked[t] ? next[t] : 0), 0)
      const unlockedNewSum = newPositions.filter(t => !locked[t]).reduce((s, t) => s + next[t], 0)
      const availableForExisting = 100 - fixedSum - unlockedNewSum

      // Reset unlocked existing holdings to initWeights, scaled to fill the available space
      const unlockedExisting = Object.keys(next).filter(
        t => t !== 'CASH' && !newPositions.includes(t) && !locked[t]
      )
      const unlockedInitSum = unlockedExisting.reduce((s, t) => s + (initWeights[t] ?? 0), 0)
      if (unlockedInitSum > 0 && availableForExisting > 0) {
        const scale = availableForExisting / unlockedInitSum
        for (const t of unlockedExisting) {
          next[t] = Math.max(REBALANCE_FLOOR, (initWeights[t] ?? 0) * scale)
        }
      }

      // Rounding correction on largest unlocked existing holding
      const total = Object.values(next).reduce((s, v) => s + v, 0)
      const diff  = parseFloat((100 - total).toFixed(8))
      if (Math.abs(diff) > 0.0001 && unlockedExisting.length > 0) {
        const largest = unlockedExisting.reduce((a, b) => next[a] >= next[b] ? a : b)
        next[largest] = Math.max(REBALANCE_FLOOR, next[largest] + diff)
      }
      return next
    })
  }

  const existingTickers = [...allHoldings.map(h => h.ticker), ...newPositions]

  return (
    <>
      <div style={s.screen}>

        {/* ── Header ── */}
        <div style={s.header}>
          <button onClick={onBack} style={s.backBtn}><BackArrow /></button>
          <span style={s.headerTitle}>Rebalance Portfolio</span>
          <div style={{ width: 40 }} />
        </div>

        {showBanner && (
          <div style={s.agentCardWrap}>
            <ManualModeBanner nvdaPct={nvdaPct} onDismiss={() => setBannerDismissed(true)} />
          </div>
        )}

        {isSuggested && (
          <div style={s.agentCardWrap}>
            <SuggestedModeThesisNote thesis={thesis} />
          </div>
        )}

        <ControlsRow
          range={globalRange}
          onRangeChange={handleGlobalRangeChange}
          sort={sort}
          setSort={setSort}
        />

        <div style={s.list}>
          {/* Existing holdings */}
          {sortHoldings(allHoldings, sort).filter(h => h.ticker !== 'CASH').map(h => (
            <HoldingRow
              key={h.ticker}
              holding={h}
              initWeight={initWeights[h.ticker] ?? h.weight_pct}
              offset={(targets[h.ticker] ?? initWeights[h.ticker]) - (initWeights[h.ticker] ?? h.weight_pct)}
              range={globalRange}
              locked={locked[h.ticker] || false}
              totalValue={totalValue}
              onOffsetChange={handleOffsetChange}
              onToggleLock={handleToggleLock}
              onRelease={handleRelease}
            />
          ))}

          {/* ── NEW: Added positions ── */}
          {newPositions.length > 0 && (
            <>
              <div style={s.newPositionsDivider}>
                <span style={s.newPositionsDividerLabel}>New positions</span>
              </div>
              {newPositions.map(ticker => (
                <NewPositionRow
                  key={ticker}
                  ticker={ticker}
                  targetPct={targets[ticker] ?? 0}
                  totalPortfolio={totalValue}
                  locked={locked[ticker] || false}
                  equalWeight={targets[ticker] ?? equalWeight}
                  initialWeight={newPositionInitialWeights[ticker]}
                  globalRange={globalRange}
                  onTargetChange={handleNewPositionChange}
                  onToggleLock={handleToggleLock}
                  onRemove={handleRemoveNewPosition}
                  onRelease={handleRelease}
                />
              ))}
            </>
          )}

          {/* ── NEW: Add position row ── */}
          <AddPositionRow onTap={() => setShowAddSheet(true)} />

          <CashSummaryRow livePortfolio={livePortfolio} onDeploy={() => setShowDeploySheet(true)} />
        </div>

        {/* ── Footer CTA ── */}
        <div style={s.footer}>
          <button style={s.ctaPrimary}
            onClick={() => { executeRebalance(targets); onSchedule(targets) }}>
            Schedule Rebalance
          </button>
        </div>

      </div>

      {/* ── Add position sheet ── */}
      {showAddSheet && (
        <AddPositionSheet
          existingTickers={existingTickers}
          onAdd={handleAddNewPosition}
          onClose={() => setShowAddSheet(false)}
        />
      )}

      {showDeploySheet && deployHandlers && (
        <CashDeploySheet
          cashAmount={livePortfolio.uninvested_cash_usd}
          onAddToExisting={deployHandlers.onAddToExisting}
          onInvestNew={deployHandlers.onInvestNew}
          onKeepCash={deployHandlers.onKeepCash}
          onClose={() => setShowDeploySheet(false)}
        />
      )}
    </>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  screen: {
    display: 'flex', flexDirection: 'column',
    background: '#0A0A0A', height: '100vh',
    overflowX: 'hidden', overflowY: 'auto',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '72px 16px 12px',
  },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: 8, display: 'flex', alignItems: 'center', width: 40, height: 40,
  },
  headerTitle: {
    fontFamily: 'var(--font-headline)', fontSize: 18, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '-0.3px',
  },
  agentCardWrap: { padding: '0 16px 12px' },
  agentCard: {
    background: '#161616', borderRadius: 12,
    borderLeft: '3px solid rgba(85,0,255,0.7)', padding: '12px 14px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  agentDot: {
    width: 7, height: 7, borderRadius: '50%', background: '#6500FF',
    marginTop: 4, flexShrink: 0, display: 'block',
  },
  agentCardText: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500,
    color: 'rgba(255,255,255,0.82)', margin: 0, lineHeight: 1.5,
  },
  dismissBtn: {
    background: 'none', border: 'none', cursor: 'pointer', padding: 2,
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  thesisNote: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: 'rgba(101,0,255,0.08)', borderRadius: 12,
    borderLeft: '3px solid rgba(101,0,255,0.6)', padding: '12px 14px',
  },
  thesisDot: {
    width: 7, height: 7, borderRadius: '50%', background: '#6500FF',
    marginTop: 4, flexShrink: 0, display: 'block',
  },
  thesisText: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500,
    color: 'rgba(255,255,255,0.82)', margin: 0, lineHeight: 1.5,
  },
  controlsRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '8px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  rangeLeft: { display: 'flex', flexDirection: 'column', gap: 2 },
  globalRangeLabel: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600,
    color: '#D1D5DB', textTransform: 'uppercase', letterSpacing: '0.08em',
  },
  rangeValueGroup: { display: 'flex', alignItems: 'center', gap: 6 },
  globalRangeValue: {
    fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700,
    color: '#FFFFFF', minWidth: 32,
  },
  rangeBtn: {
    background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '50%',
    width: 24, height: 24, display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 16, fontWeight: 400,
    color: '#D1D5DB', lineHeight: 1, padding: 0, flexShrink: 0,
  },
  sortPill: {
    display: 'flex', alignItems: 'center', gap: 5,
    background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: 99,
    padding: '4px 10px 4px 12px', cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#D1D5DB',
  },
  sortBackdrop: { position: 'fixed', inset: 0, zIndex: 10 },
  sortMenu: {
    position: 'absolute', top: 'calc(100% + 5px)', right: 0,
    background: '#1E1E1E', borderRadius: 10, padding: '3px', zIndex: 20,
    width: 'max-content', boxShadow: '0 6px 16px rgba(0,0,0,0.5)',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  sortMenuItem: {
    display: 'flex', alignItems: 'center', gap: 6, width: '100%',
    background: 'none', border: 'none', cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 400,
    color: 'rgba(255,255,255,0.75)', padding: '6px 10px',
    borderRadius: 7, textAlign: 'left', whiteSpace: 'nowrap',
  },
  sortMenuItemActive: { color: '#FFFFFF', fontWeight: 600 },
  list: { padding: '0 16px 360px' },
  rowWrap: {
    paddingTop: 10, paddingBottom: 10,
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  // New position rows — green accent
  newRowWrap: {
    paddingTop: 10, paddingBottom: 10,
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    background: 'rgba(0,200,150,0.03)',
  },
  // Divider between existing and new positions
  newPositionsDivider: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 0 4px',
  },
  newPositionsDividerLabel: {
    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
    color: '#00C896', letterSpacing: '0.1em', textTransform: 'uppercase',
  },
  // Add position tappable row
  addPositionRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '14px 0',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    cursor: 'pointer',
  },
  addPositionIcon: {
    width: 32, height: 32, borderRadius: '50%',
    background: 'rgba(101,0,255,0.12)',
    border: '1px solid rgba(101,0,255,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  addPositionLabel: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600,
    color: '#6500FF', flex: 1,
  },
  addPositionArrow: {
    fontFamily: 'var(--font)', fontSize: 13, color: '#6500FF', opacity: 0.6,
  },
  rowTop: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  logo: {
    width: 32, height: 32, borderRadius: '50%', display: 'block',
    background: '#1E1E1E', flexShrink: 0,
  },
  logoFallback: {
    width: 32, height: 32, borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  badgeLabel: {
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '0.02em',
  },
  rowLeft: {
    flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0,
  },
  rowMeta: { display: 'flex', alignItems: 'baseline', minWidth: 0, overflow: 'hidden' },
  rowGain: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500 },
  rowTicker: {
    fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700,
    color: '#FFFFFF', letterSpacing: '0.02em', flexShrink: 0,
  },
  rowDot: {
    fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB',
    flexShrink: 0, margin: '0 2px',
  },
  rowName: {
    fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0,
  },
  rowRight: {
    display: 'flex', flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: 10,
  },
  valueWeightCol: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 },
  rowValue: { fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF' },
  rowWeight: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#D1D5DB' },
  lockBtn: {
    background: 'none', border: 'none', cursor: 'pointer', padding: '1px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 1,
  },
  sliderRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 },
  sliderLabel: {
    fontFamily: 'var(--font)', fontSize: 12, fontWeight: 500,
    color: '#D1D5DB', minWidth: 36, textAlign: 'center', flexShrink: 0,
  },
  sliderWrap: { flex: 1, position: 'relative', display: 'flex', alignItems: 'center' },
  centerTick: {
    position: 'absolute', left: '50%', transform: 'translateX(-50%)',
    width: 1, height: 10, background: 'rgba(255,255,255,0.6)',
    borderRadius: 1, pointerEvents: 'none', zIndex: 0,
  },
  cashDivider: { height: 1, background: 'rgba(255,255,255,0.08)', margin: '0 -16px' },
  cashSummaryRow: {
    display: 'flex', alignItems: 'center', gap: 10, background: '#1A1A2E',
    padding: '14px 0', margin: '0 -16px', paddingLeft: 16, paddingRight: 16,
  },
  cashSummaryMeta: { display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 },
  cashSummaryLabel: { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF' },
  cashDeployLink: {
    background: 'none', border: 'none', padding: 0, cursor: 'pointer',
    fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600,
    color: '#6500FF', textAlign: 'left',
  },
  cashSummaryRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1, flexShrink: 0 },
  cashSummaryValue: { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: '#FFFFFF' },
  cashSummaryPct: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 500, color: '#D1D5DB' },
  footer: {
    position: 'fixed', bottom: '86px', left: '50%', transform: 'translateX(-50%)',
    width: 'calc(100% - 32px)', maxWidth: '361px', zIndex: 10,
    display: 'flex', flexDirection: 'column', gap: 8,
  },
  ctaPrimary: {
    flex: 1, boxSizing: 'border-box', padding: '16px 20px',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    color: '#FFFFFF', fontFamily: 'var(--font)', fontSize: 16, fontWeight: 700,
    border: 'none', borderRadius: 999, cursor: 'pointer', letterSpacing: '0.01em',
  },
  ctaSecondary: {
    flex: 1, boxSizing: 'border-box', padding: '16px 20px', background: 'transparent',
    color: '#FFFFFF', fontFamily: 'var(--font)', fontSize: 16, fontWeight: 600,
    border: '1.5px solid #6600FF', borderRadius: 999, cursor: 'pointer',
    letterSpacing: '0.01em',
  },
  // ── Search sheet ──
  searchSheet: {
    position: 'fixed', bottom: 66, left: 16, right: 16,
    background: '#1C1C1E', borderRadius: 24,
    padding: '20px 16px 24px', zIndex: 121, maxHeight: '70vh',
    display: 'flex', flexDirection: 'column',
    boxShadow: '0 8px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)',
  },
  searchInputWrap: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'rgba(255,255,255,0.07)', borderRadius: 12,
    padding: '10px 14px', border: '1px solid rgba(255,255,255,0.1)',
  },
  searchInput: {
    flex: 1, background: 'none', border: 'none', outline: 'none',
    fontFamily: 'var(--font)', fontSize: 14, color: '#FFFFFF',
    placeholder: 'rgba(107,114,128,1)',
  },
  searchResult: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)',
    cursor: 'pointer',
  },
}
