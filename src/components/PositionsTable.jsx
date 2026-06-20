import { useMemo } from 'react'
import { TrendingUp, TrendingDown, BarChart3, ShoppingBag } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { STOCKS } from '../data/stocks'
import { formatCurrency, formatPercent, calcChange } from '../utils/format'

function PositionRow({ ticker, pos }) {
  const { prices, setSelectedTicker, setActiveView } = useStore()
  const currentPrice = prices[ticker] ?? 0
  const totalValue = pos.shares * currentPrice
  const totalCost = pos.shares * pos.avgPrice
  const pnl = totalValue - totalCost
  const pnlPct = calcChange(totalValue, totalCost)
  const isPositive = pnl >= 0

  return (
    <tr
      className="border-t border-[#1c1c1f] hover:bg-[#111113] transition-colors duration-150 cursor-pointer group"
      onClick={() => { setSelectedTicker(ticker); setActiveView('dashboard') }}
    >
      {/* Ticker */}
      <td className="py-3 px-4 first:rounded-l-xl">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#27272a] flex items-center justify-center flex-shrink-0">
            <span className="mono text-[9px] font-bold text-[#f4f4f5]">{ticker}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#f4f4f5] group-hover:text-white transition-colors">{ticker}</p>
            <p className="text-[10px] text-[#71717a] hidden sm:block">{STOCKS[ticker]?.name}</p>
          </div>
        </div>
      </td>

      {/* Shares */}
      <td className="py-3 px-4 num text-sm text-[#a1a1aa] hidden sm:table-cell">
        {pos.shares.toLocaleString()}
      </td>

      {/* Avg Price */}
      <td className="py-3 px-4 num text-sm text-[#a1a1aa] hidden md:table-cell">
        {formatCurrency(pos.avgPrice)}
      </td>

      {/* Current Price */}
      <td className="py-3 px-4 num text-sm text-[#f4f4f5] font-medium">
        {formatCurrency(currentPrice)}
      </td>

      {/* Total Value */}
      <td className="py-3 px-4 num text-sm text-[#f4f4f5] font-medium hidden sm:table-cell">
        {formatCurrency(totalValue)}
      </td>

      {/* PnL */}
      <td className="py-3 px-4 last:rounded-r-xl">
        <div className={`flex flex-col ${isPositive ? 'text-[#10b981]' : 'text-[#f43f5e]'}`}>
          <span className="num text-sm font-semibold">
            {isPositive ? '+' : ''}{formatCurrency(pnl)}
          </span>
          <span className="num text-[10px] opacity-80">
            {formatPercent(pnlPct)}
          </span>
        </div>
      </td>
    </tr>
  )
}

function MobilePositionCard({ ticker, pos }) {
  const { prices, setSelectedTicker, setActiveView } = useStore()
  const currentPrice = prices[ticker] ?? 0
  const totalValue = pos.shares * currentPrice
  const totalCost = pos.shares * pos.avgPrice
  const pnl = totalValue - totalCost
  const pnlPct = calcChange(totalValue, totalCost)
  const isPositive = pnl >= 0

  return (
    <div
      className="bg-[#111113] border border-[#1c1c1f] rounded-xl p-4 cursor-pointer hover:border-[#27272a] transition-all duration-200"
      onClick={() => { setSelectedTicker(ticker); setActiveView('dashboard') }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#27272a] flex items-center justify-center">
            <span className="mono text-[9px] font-bold text-[#f4f4f5]">{ticker}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#f4f4f5]">{ticker}</p>
            <p className="num text-[10px] text-[#71717a]">{pos.shares} shares</p>
          </div>
        </div>
        <div className={`text-right ${isPositive ? 'text-[#10b981]' : 'text-[#f43f5e]'}`}>
          <p className="num text-sm font-bold">{isPositive ? '+' : ''}{formatCurrency(pnl)}</p>
          <p className="num text-[10px]">{formatPercent(pnlPct)}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Avg Price', val: formatCurrency(pos.avgPrice) },
          { label: 'Current', val: formatCurrency(currentPrice) },
          { label: 'Total Value', val: formatCurrency(totalValue) },
        ].map(({ label, val }) => (
          <div key={label}>
            <p className="text-[10px] text-[#71717a] mb-0.5">{label}</p>
            <p className="num text-xs font-semibold text-[#f4f4f5]">{val}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PositionsTable() {
  const { positions, prices, cash, portfolioValue } = useStore()
  const entries = Object.entries(positions)

  const totalPnl = useMemo(() =>
    entries.reduce((sum, [ticker, pos]) => {
      const currentPrice = prices[ticker] ?? 0
      return sum + (pos.shares * currentPrice) - (pos.shares * pos.avgPrice)
    }, 0),
    [entries, prices]
  )

  return (
    <div className="bg-[#111113] border border-[#1c1c1f] rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#1c1c1f]">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#71717a]" />
          <h2 className="text-sm font-semibold text-[#f4f4f5]">Positions</h2>
          {entries.length > 0 && (
            <span className="text-xs text-[#71717a] bg-[#27272a] px-2 py-0.5 rounded-full">
              {entries.length}
            </span>
          )}
        </div>
        {entries.length > 0 && (
          <div className="flex items-center gap-1">
            {totalPnl >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-[#10b981]" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-[#f43f5e]" />
            )}
            <span className={`num text-sm font-semibold ${totalPnl >= 0 ? 'text-[#10b981]' : 'text-[#f43f5e]'}`}>
              {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)} total PnL
            </span>
          </div>
        )}
      </div>

      {/* Empty State */}
      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#18181b] border border-[#27272a] flex items-center justify-center mb-3">
            <ShoppingBag className="w-5 h-5 text-[#52525b]" />
          </div>
          <p className="text-sm font-medium text-[#71717a]">No positions yet</p>
          <p className="text-xs text-[#52525b] mt-1">Use the trading panel to buy your first stock.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  {['Ticker', 'Shares', 'Avg Price', 'Current Price', 'Total Value', 'PnL'].map((h, i) => (
                    <th
                      key={h}
                      className={`py-2.5 px-4 text-left text-[10px] font-semibold text-[#52525b] uppercase tracking-wider ${
                        i === 1 ? 'hidden sm:table-cell' : i === 2 ? 'hidden md:table-cell' : ''
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.map(([ticker, pos]) => (
                  <PositionRow key={ticker} ticker={ticker} pos={pos} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden p-3 flex flex-col gap-3">
            {entries.map(([ticker, pos]) => (
              <MobilePositionCard key={ticker} ticker={ticker} pos={pos} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
