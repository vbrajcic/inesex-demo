import { createContext, useContext, useState, useEffect } from 'react'
import mockState from '../data/mockState'

// ─── Config ──────────────────────────────────────────────────────────────────

// Higher volatility tickers get ±0.25% per tick; others get ±0.15%
const HIGH_VOL = new Set(['NVDA', 'SMCI', 'IBIT'])

function nudge(price, ticker) {
  const maxMove = HIGH_VOL.has(ticker) ? 0.0025 : 0.0015
  const factor  = 1 + (Math.random() * 2 - 1) * maxMove
  return price * factor
}

// ─── Seed prices ─────────────────────────────────────────────────────────────

// Current prices — what the simulation starts at
function buildCurrentPrices() {
  const map = {}
  mockState.holdings.forEach(h  => { map[h.ticker] = h.current_price })
  mockState.watchlist.forEach(w => { map[w.ticker] = w.current_price })
  return map
}

// Open prices — derived from today's % change so narrative shows immediately
// openPrice = currentPrice / (1 + pctToday/100)
function buildOpenPrices() {
  const map = {}
  mockState.holdings.forEach(h => {
    map[h.ticker] = h.current_price / (1 + h.pct_change_today / 100)
  })
  mockState.watchlist.forEach(w => {
    const pct = w.pct_change_today ?? 0
    map[w.ticker] = w.current_price / (1 + pct / 100)
  })
  return map
}

// Both are fixed at module load — open prices never change
const OPEN_PRICES    = buildOpenPrices()
const INITIAL_PRICES = buildCurrentPrices()

// ─── Context ─────────────────────────────────────────────────────────────────

const PriceContext = createContext(null)

export function PriceProvider({ children }) {
  const [prices, setPrices] = useState(INITIAL_PRICES)

  useEffect(() => {
    let timeoutId

    function tick() {
      setPrices(prev => {
        const next = {}
        for (const ticker in prev) {
          next[ticker] = nudge(prev[ticker], ticker)
        }
        return next
      })
    }

    function schedule() {
      const delay = 3000 + Math.random() * 1000   // 3–4 s
      timeoutId = setTimeout(() => { tick(); schedule() }, delay)
    }

    schedule()
    return () => clearTimeout(timeoutId)
  }, [])

  return (
    <PriceContext.Provider value={{ prices, openPrices: OPEN_PRICES }}>
      {children}
    </PriceContext.Provider>
  )
}

export function usePrices() {
  return useContext(PriceContext)
}

// useLivePortfolio has moved to PortfolioContext (reads mutable holdings state)
