import { useState } from 'react'
import { DollarSign, Hash, AlertCircle } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { formatCurrency } from '../utils/format'

export default function TradingPanel() {
  const { selectedTicker, prices, cash, positions, buyStock, sellStock } = useStore()
  const [tab, setTab] = useState('buy') // 'buy' | 'sell'
  const [inputMode, setInputMode] = useState('shares') // 'shares' | 'amount'
  const [inputValue, setInputValue] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const currentPrice = prices[selectedTicker] ?? 0
  const ownedShares = positions[selectedTicker]?.shares ?? 0
  const positionValue = ownedShares * currentPrice

  const computedShares = inputMode === 'shares'
    ? parseFloat(inputValue) || 0
    : currentPrice > 0 ? parseFloat((parseFloat(inputValue) / currentPrice).toFixed(6)) : 0

  const computedCost = inputMode === 'shares'
    ? (parseFloat(inputValue) || 0) * currentPrice
    : parseFloat(inputValue) || 0

  const handleTrade = () => {
    setError('')
    if (!inputValue || computedShares <= 0) {
      setError('Please enter a valid quantity.')
      return
    }
    setLoading(true)

    setTimeout(() => {
      const shares = inputMode === 'shares'
        ? Math.floor(parseFloat(inputValue))
        : Math.floor(computedShares)

      if (shares <= 0) {
        setError('Minimum 1 share required.')
        setLoading(false)
        return
      }

      const result = tab === 'buy'
        ? buyStock(selectedTicker, shares)
        : sellStock(selectedTicker, shares)

      if (!result.success) {
        setError(result.error)
      } else {
        setInputValue('')
      }
      setLoading(false)
    }, 300)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleTrade()
  }

  const isDisabled = loading || !inputValue || computedShares <= 0

  return (
    <div className="bg-[#111113] border border-[#1c1c1f] rounded-2xl p-4 flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-[#f4f4f5]">Trade</h2>

      {/* Buy / Sell Tabs */}
      <div className="flex bg-[#09090b] rounded-xl p-1 gap-1">
        {(['buy', 'sell']).map(t => (
          <button
            key={t}
            id={`trade-tab-${t}`}
            onClick={() => { setTab(t); setError(''); setInputValue('') }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              tab === t
                ? t === 'buy'
                  ? 'bg-[#10b981]/15 text-[#10b981] shadow-sm'
                  : 'bg-[#f43f5e]/15 text-[#f43f5e] shadow-sm'
                : 'text-[#71717a] hover:text-[#a1a1aa]'
            }`}
          >
            {t === 'buy' ? 'Buy' : 'Sell'}
          </button>
        ))}
      </div>

      {/* Ticker Display */}
      <div className="flex items-center justify-between py-2 px-3 bg-[#09090b] rounded-xl border border-[#1c1c1f]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#27272a] flex items-center justify-center">
            <span className="text-[10px] font-bold text-[#f4f4f5]">{selectedTicker.slice(0, 2)}</span>
          </div>
          <span className="text-sm font-semibold text-[#f4f4f5]">{selectedTicker}</span>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-[#f4f4f5] tabular-nums">{formatCurrency(currentPrice)}</p>
          <p className="text-[10px] text-[#71717a]">per share</p>
        </div>
      </div>

      {/* Input Mode Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#71717a]">Order by:</span>
        <div className="flex bg-[#09090b] rounded-lg p-0.5 gap-0.5">
          <button
            onClick={() => { setInputMode('shares'); setInputValue('') }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              inputMode === 'shares' ? 'bg-[#27272a] text-[#f4f4f5]' : 'text-[#71717a] hover:text-[#a1a1aa]'
            }`}
          >
            <Hash className="w-3 h-3" />
            Shares
          </button>
          <button
            onClick={() => { setInputMode('amount'); setInputValue('') }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              inputMode === 'amount' ? 'bg-[#27272a] text-[#f4f4f5]' : 'text-[#71717a] hover:text-[#a1a1aa]'
            }`}
          >
            <DollarSign className="w-3 h-3" />
            Amount
          </button>
        </div>
      </div>

      {/* Input */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#52525b]">
            {inputMode === 'shares' ? 'Number of shares' : 'Dollar amount'}
          </span>
          {inputMode === 'amount' && (
            <span className="text-xs text-[#52525b] tabular-nums">
              ≈ {computedShares > 0 ? `${Math.floor(computedShares)} shares` : '0 shares'}
            </span>
          )}
        </div>
        <div className="relative">
          {inputMode === 'amount' && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52525b] text-sm pointer-events-none select-none">$</span>
          )}
          <input
            id={`trade-input-${tab}`}
            type="number"
            min="0"
            step={inputMode === 'shares' ? '1' : '0.01'}
            value={inputValue}
            onChange={e => { setInputValue(e.target.value); setError('') }}
            onKeyDown={handleKeyDown}
            placeholder={inputMode === 'shares' ? '0' : '0.00'}
            className={`w-full bg-[#09090b] border border-[#27272a] rounded-xl py-3 text-sm text-[#f4f4f5] placeholder-[#3f3f46] focus:outline-none focus:border-[#52525b] transition-all duration-200 tabular-nums ${
              inputMode === 'amount' ? 'pl-7 pr-3' : 'pl-3.5 pr-3'
            }`}
          />
        </div>
      </div>

      {/* Estimated cost */}
      {inputValue && computedShares > 0 && (
        <div className="flex items-center justify-between text-xs text-[#71717a] bg-[#09090b] px-3 py-2 rounded-lg">
          <span>{tab === 'buy' ? 'Estimated cost' : 'Estimated proceeds'}</span>
          <span className="font-medium text-[#a1a1aa] tabular-nums">
            {formatCurrency(computedCost)} ({Math.floor(computedShares)} share{Math.floor(computedShares) !== 1 ? 's' : ''})
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-[#f43f5e] bg-[#f43f5e10] border border-[#f43f5e20] px-3 py-2 rounded-lg">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Action Button */}
      <button
        id={`execute-${tab}-btn`}
        onClick={handleTrade}
        disabled={isDisabled}
        className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 min-h-[48px] ${
          tab === 'buy'
            ? 'bg-[#10b981] hover:bg-[#059669] text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 disabled:bg-[#10b981]/30 disabled:text-white/40 disabled:cursor-not-allowed disabled:shadow-none'
            : 'bg-[#f43f5e] hover:bg-[#e11d48] text-white shadow-lg shadow-rose-500/20 hover:shadow-rose-500/30 disabled:bg-[#f43f5e]/30 disabled:text-white/40 disabled:cursor-not-allowed disabled:shadow-none'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing…
          </span>
        ) : (
          `${tab === 'buy' ? 'Buy' : 'Sell'} ${selectedTicker}`
        )}
      </button>

      {/* Available Cash / Shares */}
      <div className="flex justify-between text-xs pt-1 border-t border-[#1c1c1f]">
        <div>
          <p className="text-[#71717a]">Available Cash</p>
          <p className="font-semibold text-[#f4f4f5] tabular-nums mt-0.5">{formatCurrency(cash)}</p>
        </div>
        {ownedShares > 0 && (
          <div className="text-right">
            <p className="text-[#71717a]">Owned</p>
            <p className="font-semibold text-[#f4f4f5] tabular-nums mt-0.5">{ownedShares} shares</p>
          </div>
        )}
      </div>
    </div>
  )
}
