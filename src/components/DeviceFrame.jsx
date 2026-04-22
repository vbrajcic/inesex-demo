// ─── DeviceFrame ──────────────────────────────────────────────────────────────

export default function DeviceFrame({ children }) {
  return (
    <div style={s.desktop}>
      {/* Watermark */}
      <p style={s.watermark}>INEXSEC</p>

      {/* Phone wrap — side buttons hang off this */}
      <div style={s.phoneWrap}>
        {/* Left side buttons */}
        <div style={{ ...s.sideBtn, ...s.volUp }} />
        <div style={{ ...s.sideBtn, ...s.volDown }} />
        {/* Right side button */}
        <div style={{ ...s.sideBtn, ...s.power }} />

        {/* iPhone frame */}
        <div style={s.phone}>
          {/* Dynamic Island — floats over content as hardware overlay */}
          <div style={s.dynamicIsland} />

          {/* Content — edge-to-edge, transform scopes position:fixed children */}
          <div style={s.content}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  desktop: {
    width: '100%',
    height: '100svh',
    background: '#0D0D0D',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  watermark: {
    position: 'absolute',
    bottom: 24,
    left: '50%',
    transform: 'translateX(-50%)',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.25em',
    color: 'rgba(255,255,255,0.12)',
    margin: 0,
    userSelect: 'none',
  },
  phoneWrap: {
    position: 'relative',
  },
  sideBtn: {
    position: 'absolute',
    background: '#3A3A3A',
    borderRadius: 3,
  },
  volUp: {
    left: -10,
    top: 112,
    width: 4,
    height: 36,
  },
  volDown: {
    left: -10,
    top: 162,
    width: 4,
    height: 36,
  },
  power: {
    right: -10,
    top: 140,
    width: 4,
    height: 72,
  },
  phone: {
    width: 393,
    height: 852,
    background: '#000000',
    border: '8px solid #3A3A3A',
    borderRadius: 55,
    boxShadow: '0 60px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.1), inset 0 1px 0 rgba(255,255,255,0.1)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  dynamicIsland: {
    position: 'absolute',
    top: 11,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 126,
    height: 37,
    background: '#000000',
    borderRadius: 999,
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
    zIndex: 100,
    pointerEvents: 'none',
  },
  content: {
    flex: 1,
    overflow: 'hidden',
    // Creates containing block for position:fixed descendants
    // so the nav stays within the phone frame
    transform: 'translate3d(0,0,0)',
    position: 'relative',
  },
}
