import { createContext, useContext, useState } from 'react'
import mockState from '../data/mockState'

const BasketContext = createContext(null)

const INITIAL_BUY_THEMES = [{
  id:      mockState.theme_baskets[0].theme_id,
  name:    mockState.theme_baskets[0].theme_name,
  perf7d:  mockState.theme_baskets[0].perf_7d,
  tickers: mockState.theme_baskets[0].tickers,
}]

export function BasketProvider({ children }) {
  const [buyThemes, setBuyThemes] = useState(INITIAL_BUY_THEMES)
  const [buyStocks, setBuyStocks] = useState([])
  const [sellQueue, setSellQueue] = useState(new Set())

  function removeTheme(id)     { setBuyThemes(p => p.filter(t => t.id !== id)) }
  function removeStock(ticker) { setBuyStocks(p => p.filter(s => s.ticker !== ticker)) }
  function addStock(stock)     { setBuyStocks(p => p.find(s => s.ticker === stock.ticker) ? p : [...p, stock]) }
  function addTheme(theme)     { setBuyThemes(p => p.find(t => t.id === theme.id) ? p : [...p, theme]) }

  function addToSellQueue(ticker)    { setSellQueue(p => new Set([...p, ticker])) }
  function removeFromSellQueue(ticker) {
    setSellQueue(p => { const n = new Set(p); n.delete(ticker); return n })
  }

  function clearBuyQueue()  { setBuyThemes([]); setBuyStocks([]) }
  function clearSellQueue() { setSellQueue(new Set()) }

  return (
    <BasketContext.Provider value={{
      buyThemes, buyStocks, sellQueue,
      removeTheme, removeStock, addStock, addTheme,
      addToSellQueue, removeFromSellQueue,
      clearBuyQueue, clearSellQueue,
    }}>
      {children}
    </BasketContext.Provider>
  )
}

export function useBasket() { return useContext(BasketContext) }
