// ─── CashDeploySheet ─────────────────────────────────────────────────────────
// Shared bottom sheet for deploying uninvested cash.
// Entry points: Portfolio cash row, Rebalancer cash row, Home nudge card.

export default function CashDeploySheet({
  cashAmount,
  onAddToExisting,
  onInvestNew,
  onKeepCash,
  onClose,
}) {
  const formatted = cashAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

  const options = [
    {
      icon: <PortfolioIcon />,
      title: 'Add to existing positions',
      subtitle: 'Distribute across holdings you already own',
      onTap: () => { onAddToExisting(); onClose() },
    },
    {
      icon: <BasketIcon />,
      title: 'Invest in something new',
      subtitle: 'Build a basket of new positions',
      onTap: () => { onInvestNew(); onClose() },
    },
    {
      icon: <ClockIcon />,
      title: 'Keep as cash for now',
      subtitle: "We'll check in again in 7 days",
      onTap: () => { onKeepCash(); onClose() },
    },
  ]

  return (
    <>
      <div style={s.backdrop} onClick={onClose} />
      <div style={s.sheet}>
        <div style={s.handle} />
        <div style={s.header}>
          <p style={s.title}>Deploy ${formatted}</p>
          <p style={s.subtitle}>How would you like to put it to work?</p>
        </div>
        <div style={s.rows}>
          {options.map((opt, i) => (
            <button
              key={i}
              style={{ ...s.optRow, ...(i < options.length - 1 ? s.optRowBorder : {}) }}
              onClick={opt.onTap}
            >
              <div style={s.optIconWrap}>{opt.icon}</div>
              <div style={s.optMeta}>
                <span style={s.optTitle}>{opt.title}</span>
                <span style={s.optSub}>{opt.subtitle}</span>
              </div>
              <span style={s.chevron}>›</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

// ─── Inline SVG icons ────────────────────────────────────────────────────────

function PortfolioIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="2" y="11" width="4" height="9" rx="1" fill="#6500FF" />
      <rect x="9" y="7" width="4" height="13" rx="1" fill="#6500FF" />
      <rect x="16" y="3" width="4" height="17" rx="1" fill="#6500FF" />
    </svg>
  )
}

function BasketIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="8.5" stroke="#6500FF" strokeWidth="1.5" />
      <path d="M11 7v8M7 11h8" stroke="#6500FF" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="8.5" stroke="#6500FF" strokeWidth="1.5" />
      <path d="M11 7v4.5l3 2" stroke="#6500FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    zIndex: 110,
  },
  sheet: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100%',
    maxWidth: '393px',
    background: '#1C1C1E',
    borderRadius: '24px 24px 0 0',
    zIndex: 111,
    paddingBottom: 'env(safe-area-inset-bottom, 16px)',
  },
  handle: {
    width: 40,
    height: 4,
    background: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    margin: '12px auto 0',
  },
  header: {
    padding: '16px 20px 12px',
  },
  title: {
    fontFamily: 'var(--font)',
    fontSize: 18,
    fontWeight: 700,
    color: '#FFFFFF',
    margin: 0,
    letterSpacing: '-0.2px',
  },
  subtitle: {
    fontFamily: 'var(--font)',
    fontSize: 13,
    fontWeight: 400,
    color: '#D1D5DB',
    margin: '4px 0 0',
  },
  rows: {
    padding: '4px 0 8px',
  },
  optRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    width: '100%',
    background: 'none',
    border: 'none',
    padding: '0 20px',
    height: 64,
    cursor: 'pointer',
    textAlign: 'left',
    boxSizing: 'border-box',
  },
  optRowBorder: {
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  optIconWrap: {
    width: 40,
    height: 40,
    background: 'rgba(140,82,255,0.12)',
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  optMeta: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 0,
  },
  optTitle: {
    fontFamily: 'var(--font)',
    fontSize: 15,
    fontWeight: 600,
    color: '#FFFFFF',
    letterSpacing: '-0.1px',
  },
  optSub: {
    fontFamily: 'var(--font)',
    fontSize: 12,
    fontWeight: 400,
    color: '#D1D5DB',
  },
  chevron: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.3)',
    flexShrink: 0,
    lineHeight: 1,
  },
}
