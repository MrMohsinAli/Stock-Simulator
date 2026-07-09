import { useState, useMemo, useCallback } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { TrendingUp, TrendingDown, Info } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { STOCKS, sliceByTimeframe } from '../data/stocks'
import { formatCurrency, formatPercent, calcChange, formatChartTime } from '../utils/format'

const TIMEFRAMES = ['1D', '1W', '1M', '1Y']

const MONO = "'JetBrains Mono Variable', 'JetBrains Mono', monospace"

function CustomTooltip({ active, payload, label, timeframe }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="custom-tooltip">
      <p className="text-xs text-[#71717a] mb-1" style={{ fontFamily: MONO }}>
        {formatChartTime(label, timeframe)}
      </p>
      <p className="text-sm font-semibold text-[#f4f4f5] mono">
        {formatCurrency(payload[0]?.value ?? 0)}
      </p>
    </div>
  )
}

// How many x-axis ticks to show per timeframe
const TICK_COUNTS = { '1D': 6, '1W': 7, '1M': 6, '1Y': 7 }

export default function StockChart() {
  const { 
    selectedTicker, prices, 
    timeframe, setTimeframe, 
    historyData, historyLoading, 
    apiError 
  } = useStore()

  const stock = STOCKS[selectedTicker]
  const currentPrice = prices[selectedTicker] ?? 0

  const chartData = useMemo(() => {
    if (!historyData || historyData.length === 0) return []
    // If using simulated history, we slice it; real history is already trimmed.
    const isMock = historyData.length > 1000
    const slice = isMock ? sliceByTimeframe(historyData, timeframe) : historyData

    // Append current live price as last point
    return [
      ...slice,
      { time: new Date().toISOString(), price: currentPrice },
    ]
  }, [historyData, timeframe, currentPrice])

  const openPrice = chartData[0]?.price ?? 0
  const change = calcChange(currentPrice, openPrice)
  const isPositive = change >= 0

  const minPrice = Math.min(...chartData.map(d => d.price))
  const maxPrice = Math.max(...chartData.map(d => d.price))
  const pricePad = (maxPrice - minPrice) * 0.1

  const stats = useMemo(() => [
    { label: 'Open', value: formatCurrency(openPrice) },
    { label: 'High', value: formatCurrency(maxPrice) },
    { label: 'Low', value: formatCurrency(minPrice) },
    { label: 'Market Cap', value: stock?.marketCap ?? 'N/A' },
    { label: 'P/E Ratio', value: stock?.pe?.toFixed(1) ?? 'N/A' },
    { label: 'Dividend', value: stock?.dividendYield ?? 'N/A' },
  ], [openPrice, maxPrice, minPrice, stock])

  const gradientId = `gradient-${selectedTicker}`
  const color = isPositive ? '#10b981' : '#f43f5e'

  return (
    <div className="flex flex-col gap-4">
      {/* Stock Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-md bg-[#27272a] flex items-center justify-center">
              <span className="mono text-[10px] font-bold text-[#f4f4f5]">{selectedTicker}</span>
            </div>
            <h1 className="text-base font-semibold text-[#f4f4f5]">{selectedTicker}</h1>
            <span className="text-xs text-[#71717a] bg-[#18181b] border border-[#27272a] px-2 py-0.5 rounded-full">{stock?.sector}</span>
          </div>
          <p className="text-xs text-[#71717a] max-w-sm leading-relaxed hidden sm:block">{stock?.description}</p>
        </div>
        <div className="text-right">
          <div className="num text-2xl font-bold text-[#f4f4f5]">{formatCurrency(currentPrice)}</div>
          <div className={`flex items-center justify-end gap-1 mt-0.5 ${isPositive ? 'text-[#10b981]' : 'text-[#f43f5e]'}`}>
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span className="num text-sm font-medium">{formatPercent(change)} vs open</span>
          </div>
        </div>
      </div>

      {/* Timeframe Tabs */}
      <div className="flex items-center gap-1">
        {TIMEFRAMES.map(tf => (
          <button
            key={tf}
            id={`timeframe-${tf}`}
            onClick={() => setTimeframe(tf)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              timeframe === tf
                ? 'bg-[#27272a] text-[#f4f4f5]'
                : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#18181b]'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-56 sm:h-72 w-full -mx-1 relative">
        {historyLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#111113]/50 backdrop-blur-[2px] rounded-xl transition-all duration-200">
            <span className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-[10px] text-[#71717a] font-medium tracking-wide uppercase">Updating Chart...</p>
          </div>
        )}

        {apiError && !historyLoading && (
          <div className="absolute top-2 right-2 z-10 max-w-[200px] bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-lg select-none">
            <Info className="w-3 h-3 text-rose-500 flex-shrink-0" />
            <span className="text-[9px] text-rose-400 font-medium leading-tight">
              {apiError.toLowerCase().includes("limit") ? "API limit reached. Showing sim data." : apiError}
            </span>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.18} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tickFormatter={t => formatChartTime(t, timeframe)}
              tick={{ fill: '#52525b', fontSize: 10, fontFamily: MONO }}
              axisLine={false}
              tickLine={false}
              tickCount={TICK_COUNTS[timeframe] ?? 6}
              minTickGap={40}
              padding={{ left: 8, right: 8 }}
            />
            <YAxis
              domain={[minPrice - pricePad, maxPrice + pricePad]}
              tick={{ fill: '#52525b', fontSize: 10, fontFamily: MONO }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => `$${v.toFixed(0)}`}
              width={56}
            />
            <Tooltip
              content={<CustomTooltip timeframe={timeframe} />}
              cursor={{ stroke: '#52525b', strokeWidth: 1, strokeDasharray: '4 2' }}
            />
            <ReferenceLine y={openPrice} stroke="#3f3f46" strokeDasharray="3 2" />
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-[#111113] border border-[#1c1c1f] rounded-xl p-3">
            <p className="text-[10px] text-[#71717a] uppercase tracking-wider mb-1">{label}</p>
            <p className="mono text-sm font-semibold text-[#f4f4f5] truncate">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
