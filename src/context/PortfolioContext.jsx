import { createContext, useContext, useState } from 'react'
import mockState from '../data/mockState'
import { usePrices } from './PriceContext'

// ─── Context ─────────────────────────────────────────────────────────────────

const PortfolioContext = createContext(null)

export function PortfolioProvider({ children }) {
  const { prices } = usePrices()
  const [holdings,        setHoldings]        = useState(mockState.holdings)
  const [cash,            setCash]            = useState(mockState.portfolio.uninvested_cash_usd)
  const [executedActions, setExecutedActions] = useState(new Set())

  function executeTradeStack(tickers, weights, budget) {
    setExecutedActions(prev => new Set([...prev, 'tradestack']))
  }

  function executeSell(tickers) {
    setExecutedActions(prev => new Set([...prev, 'sell']))
  }

  function executeRebalance(targetWeights) {
    setExecutedActions(prev => new Set([...prev, 'rebalance']))
  }

  return (
    <PortfolioContext.Provider value={{ holdings, cash, executedActions, executeTradeStack, executeRebalance, executeSell }}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  return useContext(PortfolioContext)
}

// ─── useLivePortfolio ────────────────────────────────────────────────────────
// Derives live holdings + portfolio totals from current tick prices and
// mutable portfolio state. weight_pct recalculates on every tick.

export function useLivePortfolio() {
  const { prices, openPrices } = usePrices()
  const { holdings, cash }     = usePortfolio()

  const rawHoldings = holdings.map(h => {
    const price    = prices[h.ticker]     ?? h.current_price
    const open     = openPrices[h.ticker] ?? h.current_price
    const value    = h.shares * price
    const pctToday = ((price - open) / open) * 100
    return { ...h, current_price: price, value_usd: value, pct_change_today: pctToday }
  })

  const investedValue = rawHoldings.reduce((s, h) => s + h.value_usd, 0)
  const totalValue    = investedValue + cash

  const liveHoldings = rawHoldings.map(h => ({
    ...h,
    weight_pct: totalValue > 0 ? (h.value_usd / totalValue) * 100 : 0,
  }))

  const todayUsd = rawHoldings.reduce((s, h) => {
    const open = openPrices[h.ticker] ?? h.current_price
    return s + h.shares * ((prices[h.ticker] ?? h.current_price) - open)
  }, 0)

  const openTotal = holdings.reduce(
    (s, h) => s + h.shares * (openPrices[h.ticker] ?? h.current_price), 0
  ) + cash

  const pctToday = openTotal > 0 ? (todayUsd / openTotal) * 100 : 0

  const livePortfolio = {
    ...mockState.portfolio,
    total_value_usd:      totalValue,
    uninvested_cash_usd:  cash,
    cash_pct:             totalValue > 0 ? (cash / totalValue) * 100 : 0,
    invested_usd:         investedValue,
    pct_change_today_usd: todayUsd,
    pct_change_today:     pctToday,
  }

  return { liveHoldings, livePortfolio, prices, openPrices }
}
