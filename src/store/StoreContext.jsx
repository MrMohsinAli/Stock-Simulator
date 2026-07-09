import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { STOCKS, INITIAL_CASH, WATCHLIST_TICKERS } from '../data/stocks'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [apiKey, setApiKeyState] = useState(() => {
    const rawKey = localStorage.getItem('finnhub_api_key') || 
                   localStorage.getItem('twelvedata_api_key') || 
                   import.meta.env.VITE_FINNHUB_API_KEY || 
                   import.meta.env.VITE_TWELVEDATA_API_KEY || 
                   ''
    return rawKey.trim()
  })

  const setApiKey = (key) => {
    const trimmed = key.trim()
    localStorage.setItem('finnhub_api_key', trimmed)
    setApiKeyState(trimmed)
  }

  const clearApiKey = () => {
    localStorage.removeItem('finnhub_api_key')
    localStorage.removeItem('twelvedata_api_key')
    setApiKeyState('')
  }

  const [selectedTicker, setSelectedTicker] = useState('AAPL')
  const [timeframe, setTimeframe] = useState('1M')

  const [prices, setPrices] = useState(() => {
    const p = {}
    Object.entries(STOCKS).forEach(([ticker, s]) => {
      p[ticker] = s.history[s.history.length - 1].price
    })
    return p
  })

  const [quotes, setQuotes] = useState({})
  const [prevPrices, setPrevPrices] = useState({})
  const [apiError, setApiError] = useState(null)
  const [cash, setCash] = useState(INITIAL_CASH)
  const [positions, setPositions] = useState({})
  const [transactions, setTransactions] = useState([])
  const [activeView, setActiveView] = useState('dashboard')
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastId.current
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  useEffect(() => {
    if (!apiKey) {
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
    }

    const fetchLiveQuotes = async () => {
      try {
        const tickers = Object.keys(STOCKS)
        const promises = tickers.map(async (ticker) => {
          const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${apiKey}`)
          if (!res.ok) {
            throw new Error(`HTTP error ${res.status} for ${ticker}`)
          }
          const val = await res.json()
          return { ticker, val }
        })

        const results = await Promise.all(promises)
        const normalizedQuotes = {}
        const nextPrices = {}
        
        results.forEach(({ ticker, val }) => {
          if (val && val.c !== undefined && val.c !== 0) {
            nextPrices[ticker] = val.c
            normalizedQuotes[ticker] = {
              close: val.c,
              percent_change: val.dp,
              open: val.o,
              high: val.h,
              low: val.l,
            }
          }
        })

        setQuotes(normalizedQuotes)
        setPrices(prev => {
          setPrevPrices(prev)
          return { ...prev, ...nextPrices }
        })
        setApiError(null)
      } catch (err) {
        console.error("Live quote fetch failed:", err)
        setApiError(err.message || "Failed to fetch live prices from Finnhub")
        addToast(`API Error: ${err.message || 'Rate limit or network issue'}`, 'error')
      }
    }

    fetchLiveQuotes()
    const interval = setInterval(fetchLiveQuotes, 30000)
    return () => clearInterval(interval)
  }, [apiKey, addToast])

  const [historyData, setHistoryData] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const historyCache = useRef({})

  useEffect(() => {
    if (!apiKey) {
      const stock = STOCKS[selectedTicker]
      if (stock) {
        setHistoryData(stock.history)
      }
      setHistoryLoading(false)
      return
    }

    const fetchHistory = async () => {
      const cacheKey = `${selectedTicker}-${timeframe}`
      if (historyCache.current[cacheKey]) {
        setHistoryData(historyCache.current[cacheKey])
        return
      }

      setHistoryLoading(true)
      try {
        let resolution = 'D'
        let from = Math.floor(Date.now() / 1000) - 30 * 24 * 3600
        const to = Math.floor(Date.now() / 1000)

        if (timeframe === '1D') {
          resolution = '15'
          from = to - 24 * 3600
        } else if (timeframe === '1W') {
          resolution = '60'
          from = to - 7 * 24 * 3600
        } else if (timeframe === '1M') {
          resolution = 'D'
          from = to - 30 * 24 * 3600
        } else if (timeframe === '1Y') {
          resolution = 'D'
          from = to - 365 * 24 * 3600
        }

        const res = await fetch(
          `https://finnhub.io/api/v1/stock/candle?symbol=${selectedTicker}&resolution=${resolution}&from=${from}&to=${to}&token=${apiKey}`
        )
        if (!res.ok) {
          throw new Error(`HTTP error ${res.status}`)
        }
        const data = await res.json()

        if (data.s === 'no_data') {
          throw new Error('No historical data available for this range')
        }

        if (data.s !== 'ok' || !Array.isArray(data.t)) {
          throw new Error(data.error || 'Access restricted on Finnhub free plan')
        }

        const formatted = data.t.map((timestamp, idx) => ({
          time: new Date(timestamp * 1000).toISOString(),
          price: parseFloat(data.c[idx]),
          volume: parseInt(data.v[idx]) || 0
        }))

        historyCache.current[cacheKey] = formatted
        setHistoryData(formatted)
        setApiError(null)
      } catch (err) {
        console.error(`Failed to fetch history for ${selectedTicker}:`, err)
        setApiError(err.message || `Failed to fetch chart history`)
        addToast(`History Error: ${err.message || 'Falling back to simulated chart'}`, 'error')

        const stock = STOCKS[selectedTicker]
        if (stock) {
          setHistoryData(stock.history)
        }
      } finally {
        setHistoryLoading(false)
      }
    }

    fetchHistory()
  }, [selectedTicker, timeframe, apiKey, addToast])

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

  const value = {
    prices, prevPrices,
    cash, positions, transactions,
    selectedTicker, setSelectedTicker,
    activeView, setActiveView,
    portfolioValue, totalEquity,
    buyStock, sellStock,
    toasts,
    apiKey, setApiKey, clearApiKey,
    timeframe, setTimeframe,
    historyData, historyLoading,
    quotes, apiError,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
