// ThemeCard — Flow 2 entry point, rendered on HomeScreen below SignalStack

function TickerChip({ ticker, held }) {
  return (
    <span style={{
      ...s.chip,
      ...(held ? s.chipHeld : s.chipOpen),
    }}>
      {ticker}{held ? '●' : '○'}
    </span>
  )
}

export default function ThemeCard({ theme, onReview, onDismiss }) {
  const perfSign = theme.perf_7d >= 0 ? '+' : ''

  return (
    <div className="theme-card" style={s.cardOuter}>
    <div style={s.card}>
      {/* Header row */}
      <div style={s.headerRow}>
        <span style={s.tag}>Theme</span>
        <span style={s.perfPill}>
          {perfSign}{theme.perf_7d}% this week
        </span>
      </div>

      {/* Theme name */}
      <p style={s.name}>{theme.theme_name}</p>

      {/* Thesis */}
      <p style={s.thesis}>{theme.thesis}</p>

      {/* Ticker chips */}
      <div style={s.chipsRow}>
        {theme.tickers.map(ticker => (
          <TickerChip
            key={ticker}
            ticker={ticker}
            held={theme.already_held.includes(ticker)}
          />
        ))}
      </div>

      {/* Upgrades line */}
      <p style={s.upgradesLine}>
        <span style={s.upgradeDot} />
        {theme.analyst_upgrades_7d} analyst upgrade{theme.analyst_upgrades_7d !== 1 ? 's' : ''} in 7 days
      </p>

      {/* CTAs */}
      <div style={s.ctaRow}>
        <button style={s.ctaPrimary} onClick={onReview}>
          Review TradeStack
        </button>
        <button style={s.ctaSecondary} onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
    </div>
  )
}

const s = {
  cardOuter: {
    borderRadius: 16,
    padding: 1,
    marginLeft: 12,
    marginRight: 12,
    background: 'linear-gradient(135deg, rgba(85,0,255,0.6) 0%, rgba(85,0,255,0.1) 100%)',
    transition: 'transform 0.15s ease',
  },
  card: {
    background: '#161616',
    borderRadius: 15,
    padding: 14,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tag: {
    fontFamily: 'var(--font)',
    fontSize: 11,
    fontWeight: 600,
    color: '#5500FF',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  perfPill: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 600,
    color: '#00C896',
    background: 'rgba(0,200,150,0.1)',
    border: '1px solid rgba(0,200,150,0.2)',
    borderRadius: 999,
    padding: '3px 10px',
  },
  name: {
    fontFamily: 'var(--font)',
    fontSize: 18,
    fontWeight: 700,
    color: '#FFFFFF',
    margin: '0 0 6px',
    letterSpacing: '-0.3px',
    lineHeight: 1.2,
  },
  thesis: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 400,
    color: '#D1D5DB',
    margin: '0 0 14px',
    lineHeight: 1.5,
  },
  chipsRow: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  chip: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 600,
    borderRadius: 999,
    padding: '5px 10px',
    letterSpacing: '0.02em',
  },
  chipHeld: {
    background: '#5500FF',
    color: '#FFFFFF',
    border: '1px solid #5500FF',
  },
  chipOpen: {
    background: 'transparent',
    color: '#5500FF',
    border: '1px solid rgba(85,0,255,0.5)',
  },
  upgradesLine: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    color: '#D1D5DB',
    margin: '0 0 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  upgradeDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: '#5500FF',
    flexShrink: 0,
    display: 'inline-block',
  },
  ctaRow: {
    display: 'flex',
    gap: 8,
  },
  ctaPrimary: {
    flex: 1,
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 600,
    color: '#FFFFFF',
    background: 'linear-gradient(180deg, #6600FF 0%, #5500FF 100%)',
    border: 'none',
    borderRadius: 999,
    padding: '10px 16px',
    cursor: 'pointer',
    letterSpacing: '0.01em',
  },
  ctaSecondary: {
    fontFamily: 'var(--font)',
    fontSize: 14,
    fontWeight: 500,
    color: '#FFFFFF',
    background: 'transparent',
    border: '1.5px solid #6600FF',
    borderRadius: 999,
    padding: '10px 16px',
    cursor: 'pointer',
  },
}
