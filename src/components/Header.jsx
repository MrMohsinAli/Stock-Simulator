import { useState, useRef, useEffect } from 'react'
import { Search, Bell, User, BarChart2, X } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { formatCurrency } from '../utils/format'
import { STOCKS, ALL_TICKERS } from '../data/stocks'

function SearchDropdown({ query, onSelect, onClose }) {
  const results = ALL_TICKERS.filter(t =>
    t.toLowerCase().includes(query.toLowerCase()) ||
    STOCKS[t].name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 6)

  if (!query || results.length === 0) return null

  return (
    <div className="absolute top-full right-0 mt-2 w-72 bg-[#18181b] border border-[#27272a] rounded-2xl overflow-hidden z-50 shadow-2xl shadow-black/50">
      {results.map(ticker => (
        <button
          key={ticker}
          onClick={() => { onSelect(ticker); onClose() }}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#27272a] transition-colors duration-150 text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#27272a] group-hover:bg-[#3f3f46] flex items-center justify-center flex-shrink-0 transition-colors">
            <span className="text-[10px] font-bold text-[#f4f4f5]">{ticker.slice(0, 2)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#f4f4f5]">{ticker}</p>
            <p className="text-xs text-[#71717a] truncate">{STOCKS[ticker].name}</p>
          </div>
          <span className="text-[10px] text-[#52525b] bg-[#27272a] px-2 py-0.5 rounded-full flex-shrink-0">
            {STOCKS[ticker].sector.split('/')[0].trim()}
          </span>
        </button>
      ))}
    </div>
  )
}

export default function Header() {
  const { totalEquity, setSelectedTicker, activeView, setActiveView } = useStore()
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [isFlashing, setIsFlashing] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const prevEquity = useRef(totalEquity)

  useEffect(() => {
    if (Math.abs(totalEquity - prevEquity.current) > 0.01) {
      setIsFlashing(true)
      const t = setTimeout(() => setIsFlashing(false), 600)
      prevEquity.current = totalEquity
      return () => clearTimeout(t)
    }
  }, [totalEquity])

  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false)
        setQuery('')
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (ticker) => {
    setSelectedTicker(ticker)
    setQuery('')
    setSearchFocused(false)
    setActiveView('dashboard')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#1c1c1f] bg-[#09090b]/95 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-14 flex items-center">

        <div className="flex items-center gap-6 flex-shrink-0">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <BarChart2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-[#f4f4f5] text-sm hidden sm:block tracking-tight">
              StockSim
            </span>
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-4 bg-[#27272a]" />

          {/* Nav tabs — with explicit gap between items */}
          <nav className="hidden sm:flex items-center gap-5">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`text-sm transition-all duration-150 ${
                activeView === 'dashboard'
                  ? 'text-[#f4f4f5] font-semibold'
                  : 'text-[#52525b] font-normal hover:text-[#a1a1aa]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveView('guide')}
              className={`text-sm transition-all duration-150 ${
                activeView === 'guide'
                  ? 'text-[#f4f4f5] font-semibold'
                  : 'text-[#52525b] font-normal hover:text-[#a1a1aa]'
              }`}
            >
              Beginner's Guide
            </button>
          </nav>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-3">

          {/* Search */}
          <div className="relative hidden sm:block" ref={searchRef}>
            <div className={`relative flex items-center rounded-xl border transition-all duration-150 ${
              searchFocused
                ? 'border-[#3f3f46] bg-[#111113] w-52'
                : 'border-[#27272a] bg-[#111113] hover:border-[#3f3f46] w-40'
            }`}>
              <Search className="absolute left-3 w-3.5 h-3.5 text-[#52525b] pointer-events-none" />
              <input
                ref={inputRef}
                id="stock-search"
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setShowSearch(true) }}
                onFocus={() => { setShowSearch(true); setSearchFocused(true) }}
                placeholder="Search tickers…"
                className="w-full bg-transparent pl-8 pr-7 py-1.5 text-sm text-[#f4f4f5] placeholder-[#52525b] focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); setShowSearch(false); inputRef.current?.focus() }}
                  className="absolute right-2.5 text-[#52525b] hover:text-[#a1a1aa] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {showSearch && (
              <SearchDropdown
                query={query}
                onSelect={handleSelect}
                onClose={() => { setShowSearch(false); setQuery(''); setSearchFocused(false) }}
              />
            )}
          </div>

          {/* Balance pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111113] border border-[#1c1c1f]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] pulse-dot flex-shrink-0" />
            <span className={`num text-sm font-semibold transition-colors duration-300 ${
              isFlashing ? 'text-[#10b981]' : 'text-[#f4f4f5]'
            }`}>
              {formatCurrency(totalEquity)}
            </span>
          </div>

          {/* Mobile nav */}
          <div className="flex sm:hidden gap-0.5 bg-[#111113] border border-[#1c1c1f] rounded-xl p-0.5">
            {[{ id: 'dashboard', label: 'Trade' }, { id: 'guide', label: 'Guide' }].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveView(id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
                  activeView === id ? 'bg-[#27272a] text-[#f4f4f5]' : 'text-[#71717a]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Bell */}
          <button
            id="notifications-btn"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525b] hover:text-[#a1a1aa] hover:bg-[#111113] border border-transparent hover:border-[#27272a] transition-all duration-150"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>

          {/* Avatar */}
          <button
            id="profile-btn"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white shadow-md shadow-indigo-500/20 hover:scale-105 transition-all duration-150"
          >
            <User className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </header>
  )
}
