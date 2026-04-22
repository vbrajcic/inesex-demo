import { useState } from 'react'
import { PriceProvider } from '../context/PriceContext'
import { PortfolioProvider } from '../context/PortfolioContext'
import { BasketProvider, useBasket } from '../context/BasketContext'
import IconHome      from './icons/IconHome'
import IconPortfolio from './icons/IconPortfolio'
import IconBasket    from './icons/IconBasket'
import IconRebalance from './icons/IconRebalance'
import IconMarket    from './icons/IconMarket'
import mockState from '../data/mockState'
import HomeScreen from './HomeScreen'
import SignalDetailScreen from './SignalDetailScreen'
import TradeScreen from './TradeScreen'
import RebalancerScreen from './RebalancerScreen'
import TradeStackScreen from './TradeStackScreen'
import TradeSheet from './TradeSheet'
import PortfolioScreen from './PortfolioScreen'
import BasketScreen from './BasketScreen'
import CashDistributionScreen from './CashDistributionScreen'
import MarketScreen from './MarketScreen'
import AssetDetailScreen from './AssetDetailScreen'
import ThemeDetailScreen from './ThemeDetailScreen'

const TABS = [
  { id: 'home',      label: 'Home'      },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'basket',    label: 'Basket'    },
  { id: 'rebalance', label: 'Rebalance' },
  { id: 'market',    label: 'Market'    },
]

const FLOW_SCREENS = [
  'insight_detail', 'trade',
  'rebalancer',
  'tradestack',
  'asset_detail', 'cash_distribution', 'theme_detail',
]

// Screens that need overflow:hidden (dial/fixed-layout screens only)
const NO_SCROLL_SCREENS = [
  'insight_detail', 'trade',
  'rebalancer',
  'tradestack',
]

const NAV_ICON_COMPONENTS = {
  home:      IconHome,
  portfolio: IconPortfolio,
  basket:    IconBasket,
  rebalance: IconRebalance,
  market:    IconMarket,
}

function TabIcon({ id, active }) {
  const Component = NAV_ICON_COMPONENTS[id]
  if (!Component) return null
  return <Component color={active ? '#6500FF' : '#D1D5DB'} />
}

// ─── AppShell ─────────────────────────────────────────────────────────────────
// Providers wrap AppShellContent so it can access all contexts via hooks.

export default function AppShell() {
  return (
    <PriceProvider>
      <PortfolioProvider>
        <BasketProvider>
          <AppShellContent />
        </BasketProvider>
      </PortfolioProvider>
    </PriceProvider>
  )
}

// ─── AppShellContent ──────────────────────────────────────────────────────────

function AppShellContent() {
  const { clearBuyQueue, addStock, addTheme, buyStocks } = useBasket()

  const [activeTab,       setActiveTab]       = useState('home')
  const [screen,          setScreen]          = useState('home')
  const [selectedInsight, setSelectedInsight] = useState(null)
  const [tradeAmount,     setTradeAmount]     = useState(0)
  const [tradeMode,       setTradeMode]       = useState('schedule')
  const [insights,        setInsights]        = useState(
    ['SIG_002', 'SIG_001', 'SIG_003', 'SIG_004', 'SIG_005', 'SIG_006']
      .map(id => mockState.active_signals.find(s => s.signal_id === id))
      .filter(Boolean)
  )
  const [themeVisible,    setThemeVisible]    = useState(true)
  const [suppressedUntil,    setSuppressedUntil]    = useState(null)
  const [tradeStackThemeId,  setTradeStackThemeId]  = useState(null)
  const [assetTicker,        setAssetTicker]        = useState(null)
  const [selectedThemeId,    setSelectedThemeId]    = useState(null)
  const [themeDetailOrigin,  setThemeDetailOrigin]  = useState('market')
  const [tradeStackOrigin,   setTradeStackOrigin]   = useState('home')
  const [rebalancerThemeId,  setRebalancerThemeId]  = useState(null)
  // Bottom sheet state — null when hidden, object when visible
  const [tradeSheet,         setTradeSheet]         = useState(null)
  const [sheetKey,           setSheetKey]           = useState(0)

  function openSheet(data) {
    setSheetKey(k => k + 1)
    setTradeSheet(data)
  }

  // ─── Navigation handlers ─────────────────────────────────────────

  function handleInsightTap(insight) {
    setSelectedInsight(insight)
    if (insight.routes_to === 'rebalancer') {
      setScreen('rebalancer')
    } else {
      setScreen('insight_detail')
    }
  }

  function handleRotationTap(insight) {
    setSelectedInsight(insight)
    setScreen('insight_detail')
  }

  function handleThemeInsightTap() {
    const sig = mockState.active_signals.find(s => s.signal_id === 'SIG_004')
    setSelectedInsight(sig)
    setScreen('insight_detail')
  }

  function handleEarningsTap() {
    const sig = mockState.active_signals.find(s => s.signal_id === 'SIG_005')
    setSelectedInsight(sig)
    setScreen('insight_detail')
  }

  function handleLoopCloseTap() {
    const sig = mockState.active_signals.find(s => s.signal_id === 'SIG_006')
    setSelectedInsight(sig)
    setScreen('insight_detail')
  }

  function handleScheduleRebalance(targets) {
    // Dismiss the rebalancer insight immediately on confirm
    setInsights(prev => prev.filter(s => s.signal_id !== 'SIG_002'))
    openSheet({ type: 'rebalancer', targets })
  }

  function handleTradeStackTap(themeId = null, origin = 'home') {
    setTradeStackThemeId(themeId)
    setTradeStackOrigin(origin)
    setScreen('tradestack')
  }

  function handleDismissTheme() {
    setThemeVisible(false)
  }

  function handleTradeStackReview(budget, weights) {
    // Resolve theme / basket / default tickers at the AppShell level
    const { theme_baskets, pending_tradestack } = mockState
    const resolvedTheme = tradeStackThemeId
      ? (theme_baskets.find(t => t.theme_tag === tradeStackThemeId) ||
         theme_baskets.find(t => t.theme_id  === tradeStackThemeId) ||
         theme_baskets[0])
      : null
    const isBasketExecute = !tradeStackThemeId && buyStocks.length > 0
    const alreadyHeld = resolvedTheme?.already_held || []
    const tickers = resolvedTheme
      ? resolvedTheme.tickers.filter(t => !alreadyHeld.includes(t))
      : isBasketExecute
      ? buyStocks.map(s => s.ticker)
      : pending_tradestack.tickers

    openSheet({
      type: 'tradestack',
      budget,
      weights,
      tickers,
      themeName: resolvedTheme?.theme_name || (isBasketExecute ? 'Execute Queue' : 'Deploy Cash'),
      thesis:    resolvedTheme?.thesis     || (isBasketExecute ? 'Review and execute your queued positions.' : 'Deploy your uninvested cash across diversified positions.'),
      alreadyHeld,
    })
  }

  function handleDismissInsight(insightId) {
    setInsights(prev => prev.filter(s => s.signal_id !== insightId))
    if (screen === 'insight_detail') setScreen('home')
  }

  function handleTrade() {
    setScreen('trade')
  }

  function handleReview(amount, mode = 'schedule') {
    setTradeAmount(amount)
    setTradeMode(mode)
    // Show sheet on top of the TradeScreen — no navigation change
    openSheet({ type: 'single', insight: selectedInsight, amount, mode })
  }

  function handleHome() {
    setSelectedInsight(null)
    setTradeAmount(0)
    setScreen('home')
  }

  const cashDeployHandlers = {
    onAddToExisting: () => setScreen('cash_distribution'),
    onInvestNew:     () => { setScreen('home'); setActiveTab('market') },
    onKeepCash:      () => setSuppressedUntil(Date.now() + 7 * 24 * 60 * 60 * 1000),
  }

  function handleAssetDetail(ticker) {
    setAssetTicker(ticker)
    setScreen('asset_detail')
  }

  function handleThemeDetail(themeId, origin = 'market') {
    setSelectedThemeId(themeId)
    setThemeDetailOrigin(origin)
    setScreen('theme_detail')
  }

  function handleBack() {
    if (screen === 'asset_detail') {
      setScreen('home')
      return
    }
    if (screen === 'theme_detail') {
      setActiveTab(themeDetailOrigin === 'basket' ? 'basket' : 'market')
      setScreen('home')
      return
    }
    if (screen === 'rebalancer') {
      setRebalancerThemeId(null)
    }
    if (screen === 'tradestack' && tradeStackOrigin === 'basket') {
      setActiveTab('basket')
      setScreen('home')
      return
    }
    const prev = {
      insight_detail:   'home',
      trade:            'insight_detail',
      rebalancer:       'home',
      tradestack:       'home',
      cash_distribution:'home',
    }
    const next = prev[screen] || 'home'
    if (next === 'home') setActiveTab('home')
    setScreen(next)
  }

  // ─── Screen routing ──────────────────────────────────────────────

  const inFlow = FLOW_SCREENS.includes(screen)

  function renderScreen() {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            insights={insights}
            onInsightTap={handleInsightTap}
            onDismissInsight={handleDismissInsight}
            themeVisible={themeVisible}
            onTradeStackTap={() => handleTradeStackTap(null)}
            onDismissTheme={handleDismissTheme}
            deployHandlers={cashDeployHandlers}
            suppressedUntil={suppressedUntil}
            onGoToRebalance={() => setActiveTab('rebalance')}
            onGoToBasket={() => setActiveTab('basket')}
            onGoToPortfolio={() => setActiveTab('portfolio')}
            onGoToMarket={() => setActiveTab('market')}
            onRotationTap={handleRotationTap}
            onThemeInsightTap={handleThemeInsightTap}
            onEarningsTap={handleEarningsTap}
            onLoopCloseTap={handleLoopCloseTap}
          />
        )
      case 'insight_detail':
        return selectedInsight ? (
          <SignalDetailScreen
            insight={selectedInsight}
            onBack={handleBack}
            onTrade={(ticker) => {
              const tradeTicker = typeof ticker === 'string' ? ticker : selectedInsight?.ticker
              const holding = mockState.holdings.find(h => h.ticker === tradeTicker)
              setSelectedInsight({
                signal_id: 'EARNINGS_TRADE',
                type: 'earnings',
                ticker: tradeTicker,
                headline: tradeTicker,
                context: holding
                  ? `${tradeTicker} reports this week. You hold ${holding.shares} shares at ${holding.weight_pct}% of your portfolio.`
                  : `${tradeTicker} reports this week.`,
                routes_to: 'trade',
              })
              setScreen('trade')
            }}
            onAddToBasket={() => {
              if (selectedInsight?.type === 'theme') {
                handleTradeStackTap(selectedInsight.theme_id)
              } else {
                const h = mockState.holdings.find(h => h.ticker === selectedInsight?.ticker)
                if (h) addStock({ ticker: h.ticker, name: h.name, price: h.current_price, pctChange: h.pct_change_today, dollarChange: h.change_today_usd })
                setActiveTab('basket')
                setScreen('home')
              }
            }}
            onDismiss={() => handleDismissInsight(selectedInsight.signal_id)}
            onRebalance={() => {
              setScreen('rebalancer')
            }}
          />
        ) : null
      case 'trade':
        return selectedInsight ? (
          <TradeScreen
            insight={selectedInsight}
            onBack={handleBack}
            onReview={handleReview}
          />
        ) : null
      case 'rebalancer': {
        const isDefenceFlow   = selectedInsight?.theme_id === 'THEME_DEFENCE'
        const isDefenceTheme  = rebalancerThemeId === 'defence_tech'
        const isCryptoTheme   = rebalancerThemeId === 'crypto_infrastructure'
        const isAITheme       = rebalancerThemeId === 'ai_infrastructure'

        const mode = (isDefenceFlow || isDefenceTheme || isCryptoTheme || isAITheme)
          ? 'suggested'
          : selectedInsight?.routes_to === 'rebalancer'
          ? 'suggested'
          : 'manual'

        const suggestion = isDefenceFlow || isDefenceTheme
          ? {
              targets: {
                // Existing positions trimmed proportionally to fund the three new Defence entries
                NVDA: 20, MSFT: 16, AMD: 11, AAPL: 9, VTI: 7, IBIT: 5,
                LMT: 5, RTX: 5, PLTR: 5, CASH: 17,
              },
              newPositions: ['LMT', 'RTX', 'PLTR'],
              thesis: 'Adds LMT, RTX, and PLTR funded by trimming existing positions and reducing cash. Each existing holding steps back proportionally — no single position is meaningfully disrupted.',
            }
          : isCryptoTheme
          ? {
              targets: {
                // Existing equity trimmed slightly; IBIT also trimmed to fund COIN + MSTR
                NVDA: 20, MSFT: 16, AMD: 11, AAPL: 9, VTI: 7, IBIT: 4,
                COIN: 5, MSTR: 5, CASH: 23,
              },
              newPositions: ['COIN', 'MSTR'],
              thesis: 'Adds COIN and MSTR by trimming existing equity positions. IBIT steps back slightly as the broader crypto infrastructure exposure expands. Cash is preserved.',
            }
          : isAITheme
          ? {
              targets: {
                // Core AI positions step back to fund SMCI + PLTR; CASH stays flat
                NVDA: 20, MSFT: 16, AMD: 11, AAPL: 9, VTI: 7, IBIT: 5,
                SMCI: 5, PLTR: 5, CASH: 22,
              },
              newPositions: ['SMCI', 'PLTR'],
              thesis: 'Adds SMCI and PLTR by trimming core AI Infrastructure positions. Each existing holding funds a proportional slice — conviction stays intact, exposure broadens.',
            }
          : selectedInsight?.routes_to === 'rebalancer'
          ? {
              targets: mockState.rebalancer.suggested_weights,
              thesis: mockState.rebalancer.impact_summary,
            }
          : null

        return (
          <RebalancerScreen
            mode={mode}
            suggestion={suggestion}
            onBack={() => { setRebalancerThemeId(null); handleBack() }}
            onSchedule={handleScheduleRebalance}
            onExplore={() => { setScreen('home'); setActiveTab('market') }}
            deployHandlers={cashDeployHandlers}
          />
        )
      }
      case 'tradestack':
        return (
          <TradeStackScreen
            onBack={handleBack}
            onReview={handleTradeStackReview}
            themeId={tradeStackThemeId}
          />
        )
      case 'cash_distribution':
        return (
          <CashDistributionScreen
            onBack={handleBack}
            onDeploy={() => { setScreen('tradestack') }}
          />
        )
      case 'asset_detail':
        return (
          <AssetDetailScreen
            ticker={assetTicker || 'NVDA'}
            onBack={handleBack}
            onAddToBasket={() => {
              setScreen('home')
              setActiveTab('basket')
            }}
            onTrade={() => {
              setSelectedInsight({
                ticker: assetTicker,
                signal_id: 'ASSET_TRADE',
                headline: assetTicker,
                context: '',
                routes_to: 'trade',
              })
              setScreen('trade')
            }}
          />
        )
      case 'theme_detail':
        return (
          <ThemeDetailScreen
            themeId={selectedThemeId || 'ai_infrastructure'}
            basketMode={themeDetailOrigin === 'basket'}
            onBack={handleBack}
            onRebalancer={() => {
              setRebalancerThemeId(selectedThemeId)
              setScreen('rebalancer')
            }}
            onTradeStack={() => handleTradeStackTap(selectedThemeId)}
            onTrade={(ticker, theme) => {
              setSelectedInsight({
                signal_id: 'THEME_CONSTITUENT_TRADE',
                type: 'theme',
                ticker,
                headline: `${ticker} · ${theme.name}`,
                context: `${theme.etfTicker} is up ${theme.perf7d > 0 ? '+' : ''}${theme.perf7d.toFixed(1)}% this week. ${ticker} is a constituent of the ${theme.name} theme.`,
                routes_to: 'trade',
              })
              setScreen('trade')
            }}
            onAddToBasket={(ticker) => {
              setScreen('home')
              setActiveTab('basket')
            }}
          />
        )
      default:
        return null
    }
  }

  function renderTab() {
    if (activeTab === 'portfolio') return (
      <PortfolioScreen
        onTradeStack={() => { setActiveTab('home'); handleTradeStackTap() }}
        deployHandlers={cashDeployHandlers}
        onNavigateToAsset={handleAssetDetail}
      />
    )
    if (activeTab === 'rebalance') return (
      <RebalancerScreen
        mode="manual"
        onSchedule={(targets) => {
          // Tab rebalancer: sheet closes back to the tab, not home
          setInsights(prev => prev.filter(s => s.signal_id !== 'SIG_002'))
          openSheet({ type: 'rebalancer', targets, fromTab: true })
        }}
        onBack={() => setActiveTab('home')}
        deployHandlers={cashDeployHandlers}
      />
    )
    if (activeTab === 'basket') return (
      <BasketScreen
        onLaunchTradeStack={(themeTag) => {
          handleTradeStackTap(themeTag || null, 'basket')
        }}
        onThemeDetail={(themeTag) => handleThemeDetail(themeTag, 'basket')}
        onSellComplete={() => { setActiveTab('home'); setScreen('home') }}
        onGoToPortfolio={() => setActiveTab('portfolio')}
      />
    )
    if (activeTab === 'market') return (
      <MarketScreen
        onNavigateToAsset={handleAssetDetail}
        onNavigateToBasket={() => setActiveTab('basket')}
        onNavigateToRebalancer={() => setActiveTab('rebalance')}
        onSelectTheme={handleThemeDetail}
      />
    )
    return null
  }

  // ── TradeSheet callbacks ──────────────────────────────────────────
  const sheetOnCancel = () => setTradeSheet(null)

  const sheetOnClose = () => {
    const sheet = tradeSheet
    setTradeSheet(null)
    if (sheet?.type === 'tradestack') { clearBuyQueue(); handleHome() }
    if (sheet?.type === 'rebalancer' && !sheet?.fromTab) handleHome()
    // single: stays on trade screen; rebalancer fromTab: stays on tab
  }

  const sheetOnPortfolio = () => {
    const sheet = tradeSheet
    if (sheet?.type === 'tradestack') clearBuyQueue()
    setTradeSheet(null)
    handleHome()
    setActiveTab('portfolio')
  }

  return (
    <div style={styles.shell}>
      <div style={styles.viewport}>
        <div className="scroll-content" style={{ ...styles.content, ...(NO_SCROLL_SCREENS.includes(screen) ? { overflowY: 'hidden', paddingBottom: 0 } : {}) }}>
          {inFlow || activeTab === 'home'
            ? renderScreen()
            : renderTab()
          }
        </div>

        {/* Bottom sheet — renders on top of everything when active */}
        {tradeSheet && (
          <TradeSheet
            key={sheetKey}
            {...tradeSheet}
            onCancel={sheetOnCancel}
            onClose={sheetOnClose}
            onPortfolio={sheetOnPortfolio}
          />
        )}

        <nav style={styles.nav}>
          <div style={styles.navItems}>
            {TABS.map(tab => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  disabled={tab.disabled}
                  onClick={() => {
                    if (tab.disabled) return
                    setActiveTab(tab.id)
                    setScreen('home')
                  }}
                  style={{
                    ...styles.navItem,
                    ...(tab.disabled ? styles.navItemDisabled : {}),
                  }}
                >
                  <TabIcon id={tab.id} active={isActive} />
                  <span style={{
                    ...styles.navLabel,
                    color: isActive ? '#6500FF' : '#D1D5DB',
                  }}>
                    {tab.label}
                  </span>
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}

const styles = {
  shell: {
    height: '100%',
    background: '#0A0A0A',
  },
  viewport: {
    width: '100%',
    height: '100%',
    background: '#0A0A0A',
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    paddingBottom: '91px',
  },
  nav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'rgba(10,10,10,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
  },
  navItems: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: '28px',
    paddingBottom: '16px',
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 999,
    background: 'rgba(255,255,255,0.3)',
    margin: '6px auto 0',
  },
  navItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: '4px',
    paddingTop: '10px',
    paddingLeft: '6px',
    paddingRight: '6px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  navItemDisabled: {
    opacity: 0.3,
    pointerEvents: 'none',
    cursor: 'default',
  },
  navLabel: {
    fontFamily: 'var(--font)',
    fontSize: '10px',
    fontWeight: 500,
    letterSpacing: '0.02em',
  },
}
