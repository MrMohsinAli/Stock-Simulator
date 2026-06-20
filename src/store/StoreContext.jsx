import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { STOCKS, INITIAL_CASH, WATCHLIST_TICKERS } from '../data/stocks'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  // Live prices – initialized from last data point of each stock's history
  const [prices, setPrices] = useState(() => {
    const p = {}
    Object.entries(STOCKS).forEach(([ticker, s]) => {
      p[ticker] = s.history[s.history.length - 1].price
    })
    return p
  })

  // Previous prices for flash animation detection
  const [prevPrices, setPrevPrices] = useState({})

  // Portfolio state
  const [cash, setCash] = useState(INITIAL_CASH)
  const [positions, setPositions] = useState({}) // { AAPL: { shares, avgPrice } }
  const [transactions, setTransactions] = useState([])

  // Selected stock ticker for the main chart
  const [selectedTicker, setSelectedTicker] = useState('AAPL')

  // Active view: 'dashboard' | 'guide'
  const [activeView, setActiveView] = useState('dashboard')

  // Toast notifications
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

    useEffect(() => {
    const interval = setInterval(() => {
      setPrices(prev => {
        const next = {}
        Object.entries(prev).forEach(([ticker, price]) => {
          const stock = STOCKS[ticker]
          const vol = stock ? 0.003 : 0.002
          const delta = price * vol * (Math.random() - 0.48)
          next[ticker] = parseFloat((price + delta).toFixed(2))
        })
        setPrevPrices(prev)
        return next
      })
    }, 4000)
    return () => clearInterval(interval)
  }, [])

    const portfolioValue = Object.entries(positions).reduce((sum, [ticker, pos]) => {
    return sum + pos.shares * (prices[ticker] ?? 0)
  }, 0)

  const totalEquity = cash + portfolioValue

    const buyStock = useCallback((ticker, shares) => {
    const price = prices[ticker]
    if (!price) return { success: false, error: 'Unknown ticker.' }
    const cost = price * shares
    if (cost > cash) return { success: false, error: 'Insufficient funds.' }
    if (shares <= 0) return { success: false, error: 'Enter a valid quantity.' }

    setCash(c => parseFloat((c - cost).toFixed(2)))
    setPositions(prev => {
      const existing = prev[ticker]
      if (existing) {
        const totalShares = existing.shares + shares
        const avgPrice = parseFloat(
          ((existing.avgPrice * existing.shares + price * shares) / totalShares).toFixed(2)
        )
        return { ...prev, [ticker]: { shares: totalShares, avgPrice } }
      }
      return { ...prev, [ticker]: { shares, avgPrice: parseFloat(price.toFixed(2)) } }
    })

    const tx = { id: Date.now(), type: 'BUY', ticker, shares, price: parseFloat(price.toFixed(2)), total: parseFloat(cost.toFixed(2)), time: new Date().toISOString() }
    setTransactions(prev => [tx, ...prev])
    addToast(`Bought ${shares} share${shares > 1 ? 's' : ''} of ${ticker}`, 'success')
    return { success: true }
  }, [cash, prices])

    const sellStock = useCallback((ticker, shares) => {
    const price = prices[ticker]
    if (!price) return { success: false, error: 'Unknown ticker.' }
    const pos = positions[ticker]
    if (!pos || pos.shares < shares) return { success: false, error: 'Not enough shares.' }
    if (shares <= 0) return { success: false, error: 'Enter a valid quantity.' }

    const proceeds = price * shares
    setCash(c => parseFloat((c + proceeds).toFixed(2)))
    setPositions(prev => {
      const remaining = prev[ticker].shares - shares
      if (remaining === 0) {
        const next = { ...prev }
        delete next[ticker]
        return next
      }
      return { ...prev, [ticker]: { ...prev[ticker], shares: remaining } }
    })

    const tx = { id: Date.now(), type: 'SELL', ticker, shares, price: parseFloat(price.toFixed(2)), total: parseFloat(proceeds.toFixed(2)), time: new Date().toISOString() }
    setTransactions(prev => [tx, ...prev])
    addToast(`Sold ${shares} share${shares > 1 ? 's' : ''} of ${ticker}`, 'error')
    return { success: true }
  }, [prices, positions])

    const addToast = useCallback((message, type = 'info') => {
    const id = ++toastId.current
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  const value = {
    prices, prevPrices,
    cash, positions, transactions,
    selectedTicker, setSelectedTicker,
    activeView, setActiveView,
    portfolioValue, totalEquity,
    buyStock, sellStock,
    toasts,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
