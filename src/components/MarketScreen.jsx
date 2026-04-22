import { useState } from 'react'
import mockState from '../data/mockState'

const BADGE_COLORS = {
  NVDA: '#76b900', MSFT: '#00a4ef', AMD: '#ED1C24',
  LMT: '#003087', RTX: '#cc0000', PLTR: '#1a1a2e',
  IBIT: '#f7931a', COIN: '#0052ff', MSTR: '#ff6b00',
}

const FULL_BLEED = new Set(['NVDA', 'AMD', 'VTI', 'COIN'])
const PADDED     = new Set(['MSFT'])
const INVERTED   = new Set(['IBIT'])

const CUSTOM_LOGOS = {
  MSTR: 'https://images.contentstack.io/v3/assets/bltb564490bc5201f31/blte8d867f76a689f4e/microstrategy-m-icon.svg',
}
const LOGO_DOMAINS = {
  NVDA: 'nvidia.com',  MSFT: 'microsoft.com', AMD:  'amd.com',
  AAPL: 'apple.com',  VTI:  'vanguard.com',   IBIT: 'blackrock.com',
  PLTR: 'palantir.com', LMT: 'lockheedmartin.com', RTX: 'rtx.com',
  COIN: 'coinbase.com', MSTR: 'strategy.com', SMCI: 'supermicro.com',
}

const ACTIVE_STORIES = [
  {
    ticker: 'NVDA', pctChange: 4.2,
    headline: 'Earnings Thursday',
    sub: 'EPS est. $7.24 · Your largest position',
    spark: [8, 11, 9, 15, 20],
    sparkColor: '#fb923c',
    border: '#F59E0B',
    bg: 'linear-gradient(160deg, rgba(245,158,11,0.18) 0%, rgba(13,13,26,0.95) 70%)',
    bdr: '1px solid rgba(245,158,11,0.28)',
    cta: 'View NVDA →',
    routes: 'asset',
  },
  {
    ticker: 'AMD', pctChange: 3.1,
    headline: 'MS Upgrade',
    sub: 'PT raised to $220 · AI Infrastructure theme',
    spark: [9, 7, 13, 11, 18],
    sparkColor: '#34d399',
    border: '#34d399',
    bg: 'linear-gradient(160deg, rgba(52,211,153,0.15) 0%, rgba(13,13,26,0.95) 70%)',
    bdr: '1px solid rgba(52,211,153,0.22)',
    cta: 'View AMD →',
    routes: 'asset',
  },
  {
    ticker: 'MSFT', pctChange: 1.8,
    headline: 'Earnings Friday',
    sub: 'PT raised to $520 · 23% upside',
    spark: [11, 9, 8, 13, 16],
    sparkColor: '#a78bfa',
    border: '#8B5CF6',
    bg: 'linear-gradient(160deg, rgba(139,92,246,0.15) 0%, rgba(13,13,26,0.95) 70%)',
    bdr: '1px solid rgba(139,92,246,0.22)',
    cta: 'View MSFT →',
    routes: 'asset',
  },
]

const THEMES = [
  {
    id: 'ai_infrastructure',
    name: 'AI Infrastructure',
    thesis: 'Hyperscaler capex accelerating through 2025. GPU cluster buildout pulling demand across the semiconductor and cloud stack.',
    perf7d: '+6.8%',
    perfPos: true,
    color: '#6500FF',
    borderColor: 'rgba(101,0,255,0.3)',
    bg: 'linear-gradient(135deg, rgba(101,0,255,0.12) 0%, #13132A 65%)',
    accentColor: '#6500FF',
    whyMovingLabel: 'Strongest theme this week',
    whyMoving: 'NVDA earnings Thursday are the near-term catalyst — a beat signals the next leg of the capex cycle. AMD\'s Morgan Stanley upgrade this morning reinforces that the GPU stack is broadening beyond NVDA.',
    analystNote: '11 upgrades across constituent names in the last 30 days',
    exposure: 51,
    exposureLabel: '51% exposure in your portfolio',
    tickers: [
      { ticker: 'NVDA', name: 'NVIDIA Corp.',          change: '+4.2%', held: true  },
      { ticker: 'MSFT', name: 'Microsoft Corp.',        change: '+1.8%', held: true  },
      { ticker: 'AMD',  name: 'Advanced Micro Devices', change: '+3.1%', held: true  },
    ],
    cashAvailable: true,
    insightType: 'theme',
    insightId: 'SIG_004',
  },
  {
    id: 'defence_tech',
    name: 'Defence Tech',
    thesis: 'Government AI contracts and autonomous systems investment driving a multi-year spending cycle across defence primes and specialist software vendors.',
    perf7d: '+4.1%',
    perfPos: true,
    color: '#00BCD4',
    borderColor: 'rgba(0,188,212,0.25)',
    bg: 'linear-gradient(135deg, rgba(0,188,212,0.10) 0%, #111120 65%)',
    accentColor: '#00BCD4',
    whyMovingLabel: 'Capital rotating in',
    whyMoving: 'NATO spending commitments and US DoD AI budget increases pulling capital into the theme. Your AI Infrastructure conviction has a natural extension here — PLTR bridges both themes directly.',
    analystNote: '2 upgrades across PLTR and LMT in the last 30 days',
    exposure: 0,
    exposureLabel: 'No exposure · rotation opportunity',
    tickers: [
      { ticker: 'LMT',  name: 'Lockheed Martin', change: '+1.2%', held: false },
      { ticker: 'RTX',  name: 'RTX Corp.',        change: '+0.9%', held: false },
      { ticker: 'PLTR', name: 'Palantir',         change: '+3.4%', held: false },
    ],
    cashAvailable: true,
    insightType: 'rotation',
    insightId: 'SIG_003',
  },
  {
    id: 'crypto_infrastructure',
    name: 'Crypto Infrastructure',
    thesis: 'Bitcoin institutional adoption via ETF wrapper. Liquid, regulated exposure to BTC price without custody risk.',
    perf7d: '+8.4%',
    perfPos: true,
    color: '#F59E0B',
    borderColor: 'rgba(245,158,11,0.2)',
    bg: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, #111120 65%)',
    accentColor: '#F59E0B',
    whyMovingLabel: "What's driving this",
    whyMoving: 'Institutional Bitcoin ETF inflows hit $800M in a single session. BlackRock IBIT surpassed $27B AUM ahead of schedule. Macro risk-on sentiment driving crypto proxy demand.',
    analystNote: 'IBIT now largest spot Bitcoin ETF by AUM globally',
    exposure: 5.9,
    exposureLabel: '5.9% exposure via IBIT',
    tickers: [
      { ticker: 'IBIT', name: 'iShares Bitcoin Trust', change: '+3.8%', held: true  },
      { ticker: 'COIN', name: 'Coinbase',               change: '+5.1%', held: false },
      { ticker: 'MSTR', name: 'MicroStrategy',          change: '+6.2%', held: false },
    ],
    cashAvailable: false,
    insightType: 'theme',
    insightId: null,
  },
]

function TickerBadge({ ticker, size = 28 }) {
  const [failed, setFailed] = useState(false)
  const domain = LOGO_DOMAINS[ticker]
  const bg = BADGE_COLORS[ticker] || '#2A2A2A'
  const fullBleed = FULL_BLEED.has(ticker)
  const padded    = PADDED.has(ticker)
  const inverted  = INVERTED.has(ticker)
  const containerBg = fullBleed ? 'transparent' : '#FFFFFF'
  const imgSize     = fullBleed ? '100%' : padded ? '88%' : '75%'
  const imgFit      = fullBleed ? 'cover' : 'contain'
  const imgFilter   = inverted ? 'invert(1)' : undefined
  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: containerBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, overflow: 'hidden',
    }}>
      {domain && !failed ? (
        <img
          src={CUSTOM_LOGOS[ticker] || `https://img.logo.dev/${domain}?token=pk_LQF1Je4nTKKoy1tsSg6rPg`}
          alt={ticker}
          style={{ width: imgSize, height: imgSize, display: 'block', objectFit: imgFit, ...(imgFilter ? { filter: imgFilter } : {}) }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={{ fontFamily: 'var(--font)', fontSize: size <= 28 ? 9 : 11, fontWeight: 700, color: '#FFF' }}>
          {ticker.slice(0, 4)}
        </span>
      )}
    </div>
  )
}

function TodayTab({ onNavigateToAsset, onSelectTheme }) {
  return (
    <>
      {/* Agent briefing */}
      <div style={{ padding: '0 16px 14px' }}>
        <div style={s.briefingCard}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={s.briefingLabel}>YOUR AGENT · TODAY</span>
          </div>
          <div style={{ height: 1, background: 'linear-gradient(90deg, rgba(139,92,246,0.5) 0%, rgba(85,0,255,0.2) 60%, transparent 100%)', marginTop: 8, marginBottom: 10, borderRadius: 1 }} />
          <span style={s.briefingHeadline}>AI/Tech +5.2% this week</span>
          <span style={s.briefingBody}>4 of your holdings in focus · NVDA earns Thu</span>
          <div style={{ marginTop: 10, display: 'flex', gap: 20 }}>
            <span style={s.briefingLink} onClick={() => onNavigateToAsset?.('NVDA')}>NVDA · Thu</span>
            <span style={{ ...s.briefingLink, color: '#a78bfa', textDecorationColor: 'rgba(167,139,250,0.4)', cursor: 'pointer' }} onClick={() => onNavigateToAsset?.('MSFT')}>MSFT · Fri</span>
            <span style={{ ...s.briefingLink, color: '#34d399', textDecorationColor: 'rgba(52,211,153,0.4)', cursor: 'pointer' }} onClick={() => onNavigateToAsset?.('AMD')}>AMD ↑</span>
          </div>
        </div>
      </div>

      {/* Active Stories */}
      <div style={{ padding: '0 16px 14px' }}>
        <p style={s.sectionLabel}>ACTIVE STORIES</p>
        <div style={s.hScroll}>
          {ACTIVE_STORIES.map(story => (
            <div
              key={story.ticker}
              style={{ ...s.storyCard, background: story.bg, border: story.bdr, borderLeft: `4px solid ${story.border}`, cursor: 'pointer' }}
              onClick={() => onNavigateToAsset?.(story.ticker)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={s.storyTicker}>{story.ticker}</span>
                <span style={{ ...s.storyPct, color: story.pctChange >= 0 ? '#4ade80' : '#f87171' }}>
                  {story.pctChange >= 0 ? '+' : ''}{story.pctChange.toFixed(1)}%
                </span>
              </div>
              <div>
                <p style={s.storyHeadline}>{story.headline}</p>
                <p style={s.storySub}>{story.sub}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 22 }}>
                    {story.spark.map((h, i) => (
                      <div key={i} style={{ width: 5, height: h, borderRadius: 2, background: story.sparkColor }} />
                    ))}
                  </div>
                  <span style={s.storyCTA}>{story.cta}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Theme entry points */}
      <div style={{ padding: '0 16px 28px' }}>
        <p style={s.sectionLabel}>THEMES</p>
        <div style={s.hScroll}>
          {THEMES.map(theme => (
            <div
              key={theme.id}
              style={{ ...s.themePillCard, background: theme.bg, border: `1px solid ${theme.borderColor}`, borderLeft: `3px solid ${theme.color}` }}
              onClick={() => onSelectTheme(theme.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={s.themePillName}>{theme.name}</span>
                <span style={{ ...s.themePillPerf, color: theme.perfPos ? '#4ade80' : '#f87171' }}>{theme.perf7d}</span>
              </div>
              <p style={s.themePillThesis}>{theme.thesis.slice(0, 80)}…</p>
              <div style={{ display: 'flex', gap: 5, marginBottom: 10 }}>
                {theme.tickers.map(t => (
                  <span key={t.ticker} style={{
                    fontFamily: 'var(--font)', fontSize: 10, fontWeight: 700,
                    color: '#FFFFFF',
                    background: `${theme.color}22`,
                    border: `1px solid ${theme.color}55`,
                    borderRadius: 999, padding: '2px 7px',
                  }}>{t.ticker}</span>
                ))}
              </div>
              <span style={{ ...s.themePillCTA, color: theme.accentColor }}>Explore theme →</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function ThemeCard({ theme, onSelectTheme }) {
  return (
    <div
      style={{
        background: theme.bg,
        border: `1px solid ${theme.borderColor}`,
        borderLeft: `3px solid ${theme.color}`,
        borderRadius: 16, padding: 16, cursor: 'pointer',
      }}
      onClick={() => onSelectTheme(theme.id)}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontFamily: 'var(--font-headline)', fontSize: 17, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px' }}>
          {theme.name}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, flexShrink: 0, paddingLeft: 12 }}>
          <span style={{ fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: theme.perfPos ? '#00C896' : '#FF4D4D' }}>{theme.perf7d}</span>
          <span style={{ fontFamily: 'var(--font)', fontSize: 10, color: '#D1D5DB' }}>7 days</span>
        </div>
      </div>

      {/* Thesis — one line only */}
      <p style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', margin: '0 0 14px', lineHeight: 1.4 }}>
        {theme.thesis}
      </p>

      {/* Constituent pills */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {theme.tickers.map(t => (
          <div key={t.ticker} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: `${theme.color}22`,
            border: `1px solid ${theme.color}55`,
            borderRadius: 999, padding: '4px 10px',
          }}>
            {t.held && (
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: theme.accentColor, flexShrink: 0, display: 'inline-block' }} />
            )}
            <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#FFFFFF' }}>{t.ticker}</span>
            <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#00C896' }}>{t.change}</span>
          </div>
        ))}
      </div>

      {/* Why it's moving */}
      {theme.whyMoving && (
        <div style={{ marginBottom: 14 }}>
          <p style={{ fontFamily: 'var(--font)', fontSize: 9, fontWeight: 700, color: theme.accentColor, letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 4px' }}>{theme.whyMovingLabel}</p>
          <p style={{ fontFamily: 'var(--font)', fontSize: 12, color: '#D1D5DB', margin: 0, lineHeight: 1.5 }}>{theme.whyMoving}</p>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12 }}>
        <span style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: theme.accentColor }}>
          {theme.exposureLabel}
        </span>
        <span style={{ fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600, color: theme.accentColor }}>
          Deep dive →
        </span>
      </div>
    </div>
  )
}

function ThemesTab({ onNavigateToAsset, onNavigateToBasket, onNavigateToRebalancer, onSelectTheme }) {
  return (
    <div style={{ padding: '0 16px 40px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p style={{ fontFamily: 'var(--font)', fontSize: 13, color: '#D1D5DB', margin: '0 0 4px', lineHeight: 1.5 }}>
        Themes are multi-name theses filtered to what's relevant for your portfolio right now.
      </p>
      {THEMES.map(theme => (
        <ThemeCard
          key={theme.id}
          theme={theme}
          onSelectTheme={onSelectTheme}
        />
      ))}
    </div>
  )
}

export default function MarketScreen({ onNavigateToAsset, onNavigateToBasket, onNavigateToRebalancer, onSelectTheme }) {
  const [activeTab, setActiveTab] = useState('today')

  function handleSelectTheme(themeId) {
    onSelectTheme?.(themeId)
  }

  function handleTabSwitch(tab) {
    setActiveTab(tab)
  }

  return (
    <div style={s.screen}>
      <div style={s.header}>
        <p style={s.headerTitle}>Market</p>
        <div style={s.tabBar}>
          <button style={{ ...s.tab, ...(activeTab === 'today' ? s.tabActive : {}) }} onClick={() => handleTabSwitch('today')}>Today</button>
          <button style={{ ...s.tab, ...(activeTab === 'themes' ? s.tabActive : {}) }} onClick={() => handleTabSwitch('themes')}>Themes</button>
        </div>
      </div>

      {activeTab === 'today' && (
        <TodayTab
          onNavigateToAsset={onNavigateToAsset}
          onSelectTheme={handleSelectTheme}
        />
      )}
      {activeTab === 'themes' && (
        <ThemesTab
          onNavigateToAsset={onNavigateToAsset}
          onNavigateToBasket={onNavigateToBasket}
          onNavigateToRebalancer={onNavigateToRebalancer}
          onSelectTheme={handleSelectTheme}
        />
      )}
    </div>
  )
}

const s = {
  screen: { background: '#0A0A0A', height: '100%', overflowY: 'auto', overflowX: 'visible', paddingBottom: 40 },
  header: { padding: '72px 16px 0', marginBottom: 24 },
  headerTitle: { fontFamily: 'var(--font-headline)', fontSize: 28, fontWeight: 800, color: '#FFFFFF', margin: '0 0 16px', letterSpacing: '-0.5px' },
  tabBar: { display: 'flex', gap: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 3 },
  tab: { flex: 1, fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#D1D5DB', background: 'none', border: 'none', borderRadius: 8, padding: '8px 0', cursor: 'pointer', transition: 'all 0.15s ease' },
  tabActive: { background: '#1C1C1E', color: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' },
  sectionLabel: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: '#a78bfa', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 8px', display: 'block' },
  briefingCard: { background: 'linear-gradient(135deg, rgba(85,0,255,0.22) 0%, rgba(40,0,120,0.18) 50%, rgba(10,5,30,0.95) 100%)', border: '1px solid rgba(120,60,255,0.45)', borderTop: '1px solid rgba(140,82,255,0.6)', borderRadius: 16, padding: 16 },
  briefingLabel: { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: '#c4b5fd', letterSpacing: '0.12em', textTransform: 'uppercase' },
  briefingHeadline: { fontFamily: 'var(--font)', fontSize: 15, color: '#f0ecff', fontWeight: 700, display: 'block', marginBottom: 4, letterSpacing: '-0.2px' },
  briefingBody: { fontFamily: 'var(--font)', fontSize: 12, color: 'rgba(196,181,253,0.7)', fontWeight: 500, display: 'block' },
  briefingLink: { fontFamily: 'var(--font)', color: '#fb923c', fontSize: 13, fontWeight: 600, textDecoration: 'underline', textDecorationColor: 'rgba(251,146,60,0.4)', textUnderlineOffset: 3, textDecorationThickness: 1, cursor: 'pointer' },
  hScroll: { display: 'flex', flexDirection: 'row', overflowX: 'auto', overflowY: 'visible', gap: 10, paddingBottom: 4, paddingRight: 16, scrollSnapType: 'x mandatory', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' },
  storyCard: { flexShrink: 0, width: '72%', height: 128, scrollSnapAlign: 'start', borderRadius: 12, padding: '12px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer', boxSizing: 'border-box' },
  storyTicker: { fontFamily: 'var(--font-headline)', fontSize: 20, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.3px' },
  storyPct: { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600 },
  storyHeadline: { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: '#FFFFFF', margin: '0 0 3px' },
  storySub: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 400, color: '#D1D5DB', margin: 0, lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  storyCTA: { fontFamily: 'var(--font)', fontSize: 11, fontWeight: 600, color: '#8B5CF6' },
  themePillCard: { flexShrink: 0, width: '78%', scrollSnapAlign: 'start', borderRadius: 14, padding: 14, cursor: 'pointer', boxSizing: 'border-box' },
  themePillName: { fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700, color: '#fff' },
  themePillPerf: { fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700 },
  themePillThesis: { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 400, color: '#D1D5DB', margin: '0 0 10px', lineHeight: 1.4 },
  themePillCTA: { fontFamily: 'var(--font)', fontSize: 12, fontWeight: 600 },
}
