import { useMemo } from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Star } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { STOCKS, WATCHLIST_TICKERS } from '../data/stocks'
import { formatCurrency, formatPercent, calcChange } from '../utils/format'

function Sparkline({ data, color }) {
  return (
    <div className="w-16 h-8" style={{ minWidth: 0 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function WatchlistItem({ ticker }) {
  const { prices, prevPrices, setSelectedTicker, selectedTicker, setActiveView } = useStore()
  const stock = STOCKS[ticker]
  const currentPrice = prices[ticker] ?? 0
  const openPrice = stock.history[0]?.price ?? currentPrice
  const change = calcChange(currentPrice, stock.history[Math.max(0, stock.history.length - 24)]?.price ?? openPrice)
  const isPositive = change >= 0
  const color = isPositive ? '#10b981' : '#f43f5e'

  // Last 48h sparkline data
  const sparkData = useMemo(() =>
    stock.history.slice(-48).map(d => ({ price: d.price })),
    [stock]
  )

  const isSelected = selectedTicker === ticker

  return (
    <button
      id={`watchlist-${ticker}`}
      onClick={() => { setSelectedTicker(ticker); setActiveView('dashboard') }}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group min-h-[48px] ${
        isSelected
          ? 'bg-[#18181b] border border-[#27272a]'
          : 'hover:bg-[#111113] border border-transparent'
      }`}
    >
      {/* Ticker Badge */}
      <div className="w-8 h-8 rounded-lg bg-[#27272a] flex items-center justify-center flex-shrink-0">
        <span className="mono text-[10px] font-bold text-[#f4f4f5]">{ticker}</span>
      </div>

      {/* Info */}
      <div className="flex-1 text-left min-w-0">
        <p className="text-sm font-semibold text-[#f4f4f5] leading-tight">{ticker}</p>
        <p className="text-[10px] text-[#71717a] truncate leading-tight">{stock.name}</p>
      </div>

      {/* Sparkline */}
      <Sparkline data={sparkData} color={color} />

      {/* Price + Change */}
      <div className="text-right flex-shrink-0 min-w-[72px]">
        <p className="num text-sm font-semibold text-[#f4f4f5]">{formatCurrency(currentPrice)}</p>
        <span className={`inline-flex items-center gap-0.5 num text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
          isPositive ? 'bg-[#10b981]/10 text-[#10b981]' : 'bg-[#f43f5e]/10 text-[#f43f5e]'
        }`}>
          {isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
          {formatPercent(change)}
        </span>
      </div>
    </button>
  )
}

export default function Watchlist() {
  return (
    <div className="bg-[#111113] border border-[#1c1c1f] rounded-2xl p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold text-[#f4f4f5]">Watchlist</h2>
        <div className="flex items-center gap-1 text-[10px] text-[#71717a]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
          Live
        </div>
      </div>
      {WATCHLIST_TICKERS.map(ticker => (
        <WatchlistItem key={ticker} ticker={ticker} />
      ))}
    </div>
  )
}
