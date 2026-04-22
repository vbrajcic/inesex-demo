import { useState, useEffect } from 'react'
import mockState from '../data/mockState'
import { useLivePortfolio } from '../context/PortfolioContext'
import CashDeploySheet from './CashDeploySheet'
import piggyBankIcon from '../assets/PiggyBank.svg'

const { user } = mockState

// Inject pulse keyframe once
const PULSE_STYLE = `@keyframes trustPulse { 0%,100% { opacity:1 } 50% { opacity:0.45 } }`
if (typeof document !== 'undefined' && !document.getElementById('trust-pulse-kf')) {
  const el = document.createElement('style')
  el.id = 'trust-pulse-kf'
  el.textContent = PULSE_STYLE
  document.head.appendChild(el)
}

// ─── Time helpers ─────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 17) return 'Good afternoon'
  return 'Good evening'
}


// ─── Format helpers ───────────────────────────────────────────────────────────

function fmtUSD(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(n)
}

function fmtSign(n, decimals = 2) {
  const sign = n >= 0 ? '+' : ''
  return `${sign}${n.toFixed(decimals)}`
}

// ─── Sparkline SVG ────────────────────────────────────────────────────────────

// 7-day mock portfolio values (Mon → today)
const SPARKLINE_DATA = [57800, 58900, 58400, 59700, 60100, 60800, 61548]

function Sparkline({ data = SPARKLINE_DATA, width = 60, height = 32 }) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 2) - 1
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <polyline
        points={pts}
        fill="none"
        stroke="#6500FF"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ─── Gear icon (inline SVG) ───────────────────────────────────────────────────

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke="#D1D5DB"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke="#D1D5DB"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ─── Agent Ticker ─────────────────────────────────────────────────────────────

function AgentTicker() {
  const messages = mockState.agent_ticker_lines || [
    "NVDA earnings Thu · 22% of portfolio",
    "AI Infrastructure +6.8% this week",
    "MSFT PT raised to $520 · +25% upside",
    "$7,200 cash ready · deploy now",
  ]
  const [index,   setIndex]   = useState(0)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIndex(i => (i + 1) % messages.length)
        setVisible(true)
      }, 400)
    }, 4000)
    return () => clearInterval(interval)
  }, [])
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      marginTop: 8,
      fontFamily: 'var(--font)',
      background: 'rgba(101,0,255,0.08)',
      border: '1px solid rgba(101,0,255,0.2)',
      borderRadius: 999,
      paddingTop: 5,
      paddingBottom: 5,
      paddingLeft: 10,
      paddingRight: 12,
      maxWidth: '100%',
      overflow: 'hidden',
    }}>
      <span style={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        background: '#6500FF',
        flexShrink: 0,
        animation: 'trustPulse 1.5s ease-in-out infinite',
      }} />
      <span style={{
        fontFamily: 'var(--font)',
        fontSize: 13,
        fontWeight: 500,
        color: '#E5E7EB',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        maxWidth: '100%',
        display: 'block',
      }}>
        {messages[index]}
      </span>
    </div>
  )
}

// ─── Draggable widget wrapper ─────────────────────────────────────────────────

function DraggableWidget({ id, dragId, dragOverId, onDragStart, onDragOver, onDrop, onDragEnd, children }) {
  const isDragging = dragId === id
  const isOver     = dragOverId === id && dragId !== id
  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; onDragStart(id) }}
      onDragOver={e  => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; onDragOver(id) }}
      onDrop={e      => { e.preventDefault(); onDrop(id) }}
      onDragEnd={onDragEnd}
      style={{
        position:   'relative',
        opacity:    isDragging ? 0.35 : 1,
        transform:  isOver ? 'scale(1.015)' : 'scale(1)',
        outline:    isOver ? '2px solid rgba(101,0,255,0.45)' : '2px solid transparent',
        borderRadius: 18,
        transition: 'opacity 0.15s, transform 0.12s, outline 0.1s',
        cursor:     isDragging ? 'grabbing' : 'default',
      }}
    >
      {children}
    </div>
  )
}

const DEFAULT_WIDGET_ORDER = [
  'portfolio_pulse', 'nvda_critical', 'earnings',
  'analyst', 'rotation_signal', 'theme', 'cash_nudge', 'loop_close',
]

// ─── Widget Settings Sheet ────────────────────────────────────────────────────

function WidgetSettingsSheet({ onClose }) {
  return (
    <>
      <div
        style={s.backdrop}
        onClick={onClose}
      />
      <div style={s.settingsSheet}>
        <div style={s.sheetHandle} />
        <div style={s.sheetHeader}>
          <span style={s.sheetTitle}>Widget Settings</span>
          <button style={s.sheetClose} onClick={onClose}>✕</button>
        </div>
        <p style={s.sheetComingSoon}>Coming soon — customise your Home feed.</p>
      </div>
    </>
  )
}

// ─── Portfolio Pulse Widget ───────────────────────────────────────────────────

function PortfolioPulseWidget({ portfolio }) {
  const isPos = portfolio.pct_change_today >= 0
  const gainColor = isPos ? '#00C896' : '#FF3B30'
  const sign = isPos ? '+' : ''

  return (
    <div style={s.card}>
      <div style={s.pulseTop}>
        {/* Left */}
        <div style={s.pulseLeft}>
          <span style={s.cardLabel}>PORTFOLIO</span>
          <span style={s.pulseValue}>{fmtUSD(portfolio.total_value_usd)}</span>
          <span style={{ ...s.pulseGain, color: gainColor }}>
            {sign}{fmtUSD(portfolio.pct_change_today_usd)} · {sign}{portfolio.pct_change_today.toFixed(2)}% today
          </span>
        </div>
        {/* Right — sparkline */}
        <div style={s.pulseRight}>
          <Sparkline />
        </div>
      </div>

      <div style={s.cardDivider} />

      {/* Agent narrative */}
      <div style={s.narrativeRow}>
        <span style={s.purpleDot} />
        <div>
          <p style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: '#6500FF', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 3px' }}>UP TODAY</p>
          <span style={s.narrativeText}>
            Your portfolio is up today, led by NVDA ahead of Thursday's earnings.
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── NVDA Earnings Signal Widget ─────────────────────────────────────────────

function NvdaEarningsWidget({ onInsightTap }) {
  return (
    <div
      style={{ ...s.card, ...s.earningsSignalCard }}
      onClick={onInsightTap}
      role="button"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: 16, fontWeight: 700, color: '#fff' }}>NVDA</span>
      </div>
      <p style={s.spotlightSub}>NVDA reports Thursday after close. EPS estimate $7.24. Worth reviewing before the print.</p>
      <p style={s.earningsSignalCTA}>Review position →</p>
    </div>
  )
}

// ─── Theme Tracker Widget ─────────────────────────────────────────────────────

const THEME_TICKERS = ['NVDA', 'MSFT', 'AMD']

function ThemeTrackerWidget({ onReviewTradeStack, heldTickers = [] }) {
  return (
    <div
      style={{ ...s.card, ...s.themeCard, background: 'linear-gradient(225deg, rgba(101,0,255,0.12) 0%, #1A1A2E 65%)' }}
      onClick={onReviewTradeStack}
      role="button"
    >
      <div style={s.themeHeader}>
        <span style={s.cardLabel}>THEME</span>
        <span style={s.themePerfBadge}>+6.8% this week</span>
      </div>
      <p style={s.themeName}>AI Infrastructure</p>
      <div style={s.chipRow}>
        {THEME_TICKERS.map(t => {
          const held = heldTickers.includes(t)
          return (
            <span key={t} style={{ ...s.themeChip, ...(held ? {} : s.themeChipUnheld) }}>
              {held && <span style={s.heldDot} />}
              {t}
            </span>
          )
        })}
      </div>
    </div>
  )
}

// ─── Earnings Widget ──────────────────────────────────────────────────────────

function EarningsWidget({ onTap }) {
  return (
    <div style={s.earningsCard} onClick={onTap} role="button">
      {/* Top row */}
      <div style={s.earningsHeader}>
        <span style={s.earningsLabel}>EARNINGS</span>
      </div>

      {/* Two ticker blocks */}
      <div style={s.earningsRow}>
        <div style={s.earningsBlock}>
          <span style={s.earningsTicker}>NVDA</span>
          <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#C4B5FD' }}>$7.24 est.</span>
          <span style={s.earningsWhen}>Thu · After close</span>
        </div>
        <div style={s.earningsDivider} />
        <div style={s.earningsBlock}>
          <span style={s.earningsTicker}>MSFT</span>
          <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#C4B5FD' }}>$3.11 est.</span>
          <span style={s.earningsWhen}>Fri · After close</span>
        </div>
      </div>

      {/* Footer */}
      <p style={s.earningsFooter}>Your two biggest positions report this week. Tap to review →</p>
    </div>
  )
}

// ─── Analyst Signal Widget ────────────────────────────────────────────────────

function AnalystWidget({ onInsightTap }) {
  return (
    <div style={s.analystCard} onClick={onInsightTap} role="button">
      {/* Top row */}
      <div style={s.analystHeader}>
        <span style={s.analystLabel}>ANALYST</span>
        <span style={s.analystBadge}>HIGH</span>
      </div>

      {/* Content row */}
      <div style={s.analystContent}>
        <span style={s.analystTickerPill}>MSFT</span>
        <span style={s.analystText}>PT raised $415 → $520</span>
      </div>

      {/* Footer */}
      <p style={s.analystFooter}>+25% upside gap · Tap to explore →</p>
    </div>
  )
}

// ─── Loop Close Card ──────────────────────────────────────────────────────────

function LoopCloseCard({ onTap }) {
  return (
    <div style={s.loopCard} onClick={onTap} role="button">
      <div style={s.loopHeader}>
        <span style={s.loopLabel}>LOOP CLOSE</span>
        <span style={s.loopTime}>7 days ago</span>
      </div>
      <p style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 400, color: '#D1D5DB', margin: '0 0 8px' }}>AI Infrastructure basket · Jan 18</p>
      <p style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: '0 0 4px', letterSpacing: '-0.2px' }}>NVDA +12.1% · MSFT +4.3% · AMD +2.8%</p>
      <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: '0 0 2px' }}>AI Infrastructure basket deployed</p>
      <p style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 500, color: '#00C896', margin: 0 }}>+$1,247 portfolio impact since execution</p>
    </div>
  )
}

// ─── Cash Nudge ───────────────────────────────────────────────────────────────

function CashNudge({ cashUsd, onDeploy }) {
  return (
    <div style={s.cashNudgeCard} onClick={onDeploy} role="button">
      <div style={s.cashNudgeLeft}>
        <img src={piggyBankIcon} alt="" style={s.cashNudgeIcon} />
        <span style={s.cashNudgeText}>{fmtUSD(cashUsd)} uninvested</span>
      </div>
      <span style={s.cashNudgeBtn}>Deploy →</span>
    </div>
  )
}

// ─── RotationSignalWidget ─────────────────────────────────────────────────────

function RotationSignalWidget({ onTap }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(0,188,212,0.10) 0%, #111120 65%)',
        border: '1px solid rgba(0,188,212,0.2)',
        borderLeft: '4px solid #00BCD4',
        borderRadius: 16,
        padding: '14px 16px',
        cursor: 'pointer',
        boxShadow: '0 0 20px rgba(0,188,212,0.06)',
      }}
      onClick={onTap}
      role="button"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: '#E5E7EB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          ROTATION
        </span>
      </div>
      <p style={{ fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: '0 0 10px', lineHeight: 1.35 }}>
        Capital rotating into Defence Tech. You have no exposure.
      </p>
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {['PLTR', 'LMT'].map(t => (
          <span key={t} style={{
            fontFamily: 'var(--font)',
            fontSize: 11,
            fontWeight: 700,
            color: '#FFFFFF',
            background: 'rgba(0,188,212,0.15)',
            border: '1px solid rgba(0,188,212,0.3)',
            borderRadius: 20,
            padding: '3px 10px',
          }}>
            {t}
          </span>
        ))}
      </div>
      <p style={{ fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#00BCD4', margin: 0 }}>
        Explore rotation →
      </p>
    </div>
  )
}

// ─── HomeScreen ───────────────────────────────────────────────────────────────

export default function HomeScreen({
  // existing props (kept for AppShell compat)
  insights, onInsightTap, onDismissInsight,
  themeVisible, onTradeStackTap, onDismissTheme,
  deployHandlers, suppressedUntil,
  // new nav props
  onGoToRebalance,
  onGoToBasket,
  onGoToPortfolio,
  onGoToMarket,
  onRotationTap,
  onThemeInsightTap,
  onEarningsTap,
  onLoopCloseTap,
}) {
  const { livePortfolio, liveHoldings } = useLivePortfolio()

  const [showDeploySheet,   setShowDeploySheet]   = useState(false)
  const [showSettingsSheet, setShowSettingsSheet] = useState(false)
  const [widgetOrder,       setWidgetOrder]       = useState(DEFAULT_WIDGET_ORDER)
  const [dragId,            setDragId]            = useState(null)
  const [dragOverId,        setDragOverId]        = useState(null)

  // Earnings signal is always shown this week (NVDA reports Thursday)
  const showEarningsSignal = true

  // Cash nudge
  const hasCash = livePortfolio.uninvested_cash_usd > 0

  // Held tickers for theme chip indicators
  const heldTickers = liveHoldings.map(h => h.ticker)

  // ── Drag handlers ────────────────────────────────────────────────
  function handleDragStart(id)  { setDragId(id) }
  function handleDragOver(id)   { if (id !== dragId) setDragOverId(id) }
  function handleDragEnd()      { setDragId(null); setDragOverId(null) }
  function handleDrop(targetId) {
    if (!dragId || dragId === targetId) return
    setWidgetOrder(prev => {
      const next = [...prev]
      const from = next.indexOf(dragId)
      const to   = next.indexOf(targetId)
      next.splice(from, 1)
      next.splice(to, 0, dragId)
      return next
    })
    setDragId(null)
    setDragOverId(null)
  }

  // ── Widget renderer ──────────────────────────────────────────────
  function renderWidget(id) {
    switch (id) {
      case 'portfolio_pulse':
        return <PortfolioPulseWidget portfolio={{ ...livePortfolio, total_value_usd: mockState.portfolioDisplayValue }} />
      case 'nvda_critical':
        return showEarningsSignal
          ? <NvdaEarningsWidget onInsightTap={() => onInsightTap && onInsightTap(insights?.find(s => s.signal_id === 'SIG_001'))} />
          : null
      case 'earnings':
        return <EarningsWidget onTap={onEarningsTap || (() => {})} />
      case 'analyst':
        return <AnalystWidget onInsightTap={() => onInsightTap && onInsightTap(insights?.find(s => s.signal_id === 'SIG_002'))} />
      case 'rotation_signal':
        return (
          <RotationSignalWidget
            onTap={() => onRotationTap && onRotationTap(
              mockState.active_signals.find(s => s.signal_id === 'SIG_003')
            )}
          />
        )
      case 'theme':
        return themeVisible
          ? <ThemeTrackerWidget
              onReviewTradeStack={onThemeInsightTap || onGoToBasket || onTradeStackTap || (() => {})}
              heldTickers={heldTickers}
            />
          : null
      case 'cash_nudge':
        return hasCash
          ? <CashNudge cashUsd={livePortfolio.uninvested_cash_usd} onDeploy={() => setShowDeploySheet(true)} />
          : null
      case 'loop_close':
        return <LoopCloseCard onTap={onLoopCloseTap || (() => {})} />
      default:
        return null
    }
  }

  return (
    <div style={s.screen}>

      {/* ── Header row: greeting + gear — fixed, not draggable ── */}
      <div style={s.headerRow}>
        <div style={{ overflow: 'hidden', minWidth: 0 }}>
          <p style={s.greeting}>{getGreeting()}, {user.name}</p>
          <AgentTicker />
        </div>
        <button style={s.gearBtn} onClick={() => setShowSettingsSheet(true)}>
          <GearIcon />
        </button>
      </div>

      {/* ── Draggable widget feed ── */}
      {widgetOrder.map(id => {
        const content = renderWidget(id)
        if (!content) return null
        return (
          <DraggableWidget
            key={id}
            id={id}
            dragId={dragId}
            dragOverId={dragOverId}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
          >
            {content}
          </DraggableWidget>
        )
      })}

      {/* ── Cash deploy sheet ── */}
      {showDeploySheet && deployHandlers && (
        <CashDeploySheet
          cashAmount={livePortfolio.uninvested_cash_usd}
          onAddToExisting={deployHandlers.onAddToExisting}
          onInvestNew={deployHandlers.onInvestNew}
          onKeepCash={deployHandlers.onKeepCash}
          onClose={() => setShowDeploySheet(false)}
        />
      )}

      {/* ── Widget settings sheet ── */}
      {showSettingsSheet && (
        <WidgetSettingsSheet onClose={() => setShowSettingsSheet(false)} />
      )}
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  screen: {
    padding: '72px 16px 100px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    overflowX: 'hidden',
  },

  // Header
  headerRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  greeting: {
    fontFamily: 'var(--font-headline)',
    fontSize: 28,
    fontWeight: 700,
    color: '#FFFFFF',
    margin: 0,
    letterSpacing: '-0.5px',
    lineHeight: 1.2,
  },
  gearBtn: {
    background: 'none',
    border: 'none',
    padding: 4,
    cursor: 'pointer',
    marginTop: 2,
    flexShrink: 0,
  },

  // Shared card base
  card: {
    background: '#1A1A2E',
    borderRadius: 16,
    padding: 16,
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },

  cardLabel: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 700,
    color: '#E5E7EB',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: 4,
  },

  cardDivider: {
    height: 1,
    background: 'rgba(255,255,255,0.06)',
    margin: '12px 0',
  },

  // Portfolio Pulse
  pulseTop: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  pulseLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  pulseRight: {
    paddingTop: 14,
    flexShrink: 0,
  },
  pulseValue: {
    fontFamily: 'var(--font-headline)',
    fontSize: 32,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.5px',
    lineHeight: 1,
  },
  pulseGain: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 500,
    marginTop: 4,
  },
  narrativeRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
  },
  purpleDot: {
    display: 'inline-block',
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: '#6500FF',
    marginTop: 4,
    flexShrink: 0,
  },
  narrativeText: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#E5E7EB',
    fontStyle: 'normal',
    lineHeight: 1.5,
  },

  // Earnings Signal Card (replaces old CRITICAL spotlight)
  earningsSignalCard: {
    borderLeft: '3px solid rgba(245,158,11,0.6)',
    padding: '14px 16px',
    cursor: 'pointer',
    background: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, transparent 60%)',
  },
  earningsSignalCTA: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 600,
    color: '#F59E0B',
    margin: '8px 0 0',
  },
  spotlightHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tickerPill: {
    fontFamily: 'var(--font)',
    fontSize: 18,
    fontWeight: 700,
    color: '#FFFFFF',
    background: 'transparent',
    borderRadius: 0,
    padding: '0',
    letterSpacing: '-0.5px',
  },
  criticalBadge: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 600,
    color: 'rgba(239,68,68,1)',
    background: 'transparent',
    border: '1px solid rgba(239,68,68,0.6)',
    borderRadius: 999,
    padding: '3px 10px',
    letterSpacing: '0.06em',
  },
  spotlightSub: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 600,
    color: '#FFFFFF',
    margin: 0,
    lineHeight: 1.4,
  },

  // Trust score footer
  trustDivider: {
    height: 1,
    background: 'rgba(255,255,255,0.06)',
    margin: '10px 0 8px',
  },
  trustRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trustLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  trustPulseDot: {
    display: 'inline-block',
    width: 5,
    height: 5,
    borderRadius: '50%',
    background: '#8B5CF6',
    flexShrink: 0,
    animation: 'trustPulse 1.5s ease-in-out infinite',
  },
  trustLabel: {
    fontFamily: 'var(--font)',
    fontSize: 10,
    fontWeight: 500,
    color: '#6500FF',
  },
  trustDots: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  trustDot: {
    display: 'inline-block',
    width: 6,
    height: 6,
    borderRadius: '50%',
    flexShrink: 0,
  },

  // Theme Tracker
  themeCard: {
    borderLeft: '3px solid #6500FF',
    padding: '14px 16px',
    cursor: 'pointer',
  },
  themeHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  themePerfBadge: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#00C896',
    background: 'transparent',
    border: '1px solid rgba(16,185,129,0.55)',
    borderRadius: 999,
    padding: '3px 10px',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  themeName: {
    fontFamily: 'var(--font-headline)',
    fontSize: 16,
    fontWeight: 700,
    color: '#FFFFFF',
    margin: '0 0 10px',
    letterSpacing: '-0.3px',
  },
  chipRow: {
    display: 'flex',
    gap: 5,
    flexWrap: 'wrap',
  },
  // New held-indicator chips
  themeChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#FFFFFF',
    background: 'rgba(101,0,255,0.2)',
    border: '1px solid rgba(101,0,255,0.35)',
    borderRadius: 20,
    padding: '4px 10px',
    letterSpacing: '0.03em',
  },
  themeChipUnheld: {
    opacity: 0.7,
  },
  heldDot: {
    display: 'inline-block',
    width: 5,
    height: 5,
    borderRadius: '50%',
    background: '#8B5CF6',
    flexShrink: 0,
  },

  // Earnings Widget
  earningsCard: {
    background: 'linear-gradient(135deg, rgba(245,158,11,0.13) 0%, #111120 65%)',
    border: '1px solid rgba(251,191,36,0.2)',
    borderLeft: '4px solid #F59E0B',
    borderRadius: 16,
    padding: '14px 16px',
    boxShadow: '0 0 20px rgba(245,158,11,0.08)',
    cursor: 'pointer',
  },
  earningsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  earningsLabel: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 700,
    color: '#E5E7EB',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  earningsBadge: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#F59E0B',
    background: 'transparent',
    border: '1px solid rgba(245,158,11,0.55)',
    borderRadius: 999,
    padding: '3px 10px',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  earningsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    marginBottom: 10,
  },
  earningsBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    flex: 1,
  },
  earningsTicker: {
    fontFamily: 'var(--font)',
    fontSize: 18,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  earningsWhen: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 400,
    color: '#D1D5DB',
  },
  earningsDivider: {
    width: 1,
    height: 32,
    background: 'rgba(255,255,255,0.06)',
    flexShrink: 0,
  },
  earningsFooter: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 500,
    color: '#6500FF',
    margin: 0,
  },

  // Analyst Signal Widget
  analystCard: {
    background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, #13132A 60%)',
    border: '1px solid rgba(139,92,246,0.2)',
    borderLeft: '4px solid #8B5CF6',
    borderRadius: 16,
    padding: '14px 16px',
    boxShadow: '0 0 20px rgba(139,92,246,0.08)',
    cursor: 'pointer',
  },
  analystHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  analystLabel: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 700,
    color: '#E5E7EB',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  analystBadge: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 700,
    color: '#8B5CF6',
    background: 'transparent',
    border: '1px solid rgba(139,92,246,0.55)',
    borderRadius: 999,
    padding: '3px 10px',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  analystContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  analystTickerPill: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 700,
    color: '#FFFFFF',
    background: 'rgba(139,92,246,0.2)',
    border: '1px solid rgba(139,92,246,0.35)',
    borderRadius: 999,
    padding: '4px 12px',
    letterSpacing: '0.04em',
    flexShrink: 0,
  },
  analystText: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  analystFooter: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 500,
    color: '#6500FF',
    margin: 0,
  },

  // Loop Close Card
  loopCard: {
    background: 'linear-gradient(120deg, rgba(16,185,129,0.08) 0%, #111120 65%)',
    border: '1px solid rgba(16,185,129,0.2)',
    borderLeft: '4px solid #00C896',
    borderRadius: 16,
    padding: '14px 16px',
    boxShadow: '0 0 20px rgba(16,185,129,0.06)',
    cursor: 'pointer',
  },
  loopHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  loopLabel: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 700,
    color: '#E5E7EB',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  loopTime: {
    fontFamily: 'var(--font)',
    fontSize: 10,
    fontWeight: 400,
    color: '#D1D5DB',
  },
  loopText: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 400,
    color: '#C4B5FD',
    margin: 0,
    lineHeight: 1.5,
  },

  // Cash Nudge
  cashNudgeCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'linear-gradient(90deg, rgba(255,45,155,0.12) 0%, #13132A 60%)',
    border: '1px solid rgba(255,192,203,0.2)',
    borderLeft: '4px solid #FF2D9B',
    borderRadius: 16,
    padding: '14px 16px',
    boxShadow: '0 0 24px rgba(255,45,155,0.08)',
    cursor: 'pointer',
  },
  cashNudgeLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  cashNudgeIcon: {
    width: 20,
    height: 20,
    flexShrink: 0,
  },
  cashNudgeText: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 500,
    color: '#FFFFFF',
  },
  cashNudgeBtn: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 700,
    color: '#FF2D9B',
    flexShrink: 0,
  },

  // Widget settings sheet
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    zIndex: 110,
  },
  settingsSheet: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: '#1C1C1E',
    borderRadius: '24px 24px 0 0',
    padding: '12px 20px 40px',
    zIndex: 111,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 999,
    background: 'rgba(255,255,255,0.2)',
    margin: '0 auto 16px',
  },
  sheetHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: 'var(--font-headline)',
    fontSize: 17,
    fontWeight: 700,
    color: '#FFFFFF',
  },
  sheetClose: {
    background: 'none',
    border: 'none',
    color: '#D1D5DB',
    fontSize: 16,
    cursor: 'pointer',
    padding: 4,
  },
  sheetComingSoon: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    color: '#D1D5DB',
    margin: 0,
    lineHeight: 1.5,
  },
}
