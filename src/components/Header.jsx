import { useState, useRef, useEffect } from 'react'
import { Search, Bell, User, BarChart2, X, Settings } from 'lucide-react'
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
          onMouseDown={(e) => { e.preventDefault(); onSelect(ticker); onClose() }}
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

function Logo() {
  return (
    <div className="flex items-center gap-2.5 group cursor-pointer select-none">
      <div className="relative w-8 h-8 flex items-center justify-center">
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-indigo-500/20 blur-md rounded-full group-hover:bg-indigo-500/35 transition-all duration-300" />
        
        {/* SVG Logo */}
        <svg
          viewBox="0 0 32 32"
          className="w-8 h-8 relative z-10 transition-transform duration-300 group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <path
            d="M6 22L12 16L18 20L26 10"
            stroke="url(#logo-grad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 26H26"
            stroke="#27272a"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="26" cy="10" r="3.5" fill="#818cf8" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#f4f4f5] to-[#a1a1aa] text-sm leading-none tracking-tight group-hover:from-white group-hover:to-[#d4d4d8] transition-all">
          StockSim
        </span>
        <span className="text-[8px] text-[#52525b] font-medium tracking-wider uppercase leading-none mt-1">
          Market Simulator
        </span>
      </div>
    </div>
  )
}

export default function Header() {
  const { totalEquity, setSelectedTicker, activeView, setActiveView, apiKey, setApiKey, clearApiKey } = useStore()
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [isFlashing, setIsFlashing] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const prevEquity = useRef(totalEquity)

  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [modalKeyInput, setModalKeyInput] = useState(apiKey)

  useEffect(() => {
    setModalKeyInput(apiKey)
  }, [apiKey])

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

  const handleSaveKey = () => {
    setApiKey(modalKeyInput)
    setShowSettingsModal(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      const results = ALL_TICKERS.filter(t =>
        t.toLowerCase().includes(query.toLowerCase()) ||
        STOCKS[t].name.toLowerCase().includes(query.toLowerCase())
      )
      if (results.length > 0) {
        handleSelect(results[0])
      }
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#1c1c1f] bg-[#09090b]/95 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-14 flex items-center">

        <div className="flex items-center gap-6 flex-shrink-0">
          {/* Logo */}
          <Logo />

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
              <input
                ref={inputRef}
                id="stock-search"
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setShowSearch(true) }}
                onFocus={() => { setShowSearch(true); setSearchFocused(true) }}
                onKeyDown={handleKeyDown}
                placeholder="Search tickers…"
                className="w-full bg-transparent pl-3.5 pr-7 py-1.5 text-sm text-[#f4f4f5] placeholder-[#52525b] focus:outline-none"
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

          {/* API Mode Badge */}
          <div 
            onClick={() => setShowSettingsModal(true)}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold select-none cursor-pointer transition-all duration-200 hover:scale-105 ${
              apiKey 
                ? 'bg-[#10b981]/5 border-[#10b981]/25 text-[#10b981] hover:bg-[#10b981]/10' 
                : 'bg-[#f59e0b]/5 border-[#f59e0b]/25 text-[#f59e0b] hover:bg-[#f59e0b]/10'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-[#10b981] pulse-dot' : 'bg-[#f59e0b]'}`} />
            {apiKey ? 'Live API' : 'Sim Mode'}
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

          {/* Settings */}
          <button
            id="api-settings-btn"
            onClick={() => setShowSettingsModal(true)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525b] hover:text-[#a1a1aa] hover:bg-[#111113] border border-transparent hover:border-[#27272a] transition-all duration-150"
            title="Finnhub API Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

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

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 fade-in">
          <div className="relative w-full max-w-md bg-[#0c0c0e]/95 border border-[#1c1c1f] rounded-2xl p-6 shadow-2xl shadow-black/80 flex flex-col gap-5">
            {/* Glow effect */}
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 pointer-events-none -z-10" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1c1c1f] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#f4f4f5]">Finnhub API</h3>
                <p className="text-xs text-[#71717a] mt-0.5">Fetch real stock prices and chart data.</p>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525b] hover:text-[#a1a1aa] hover:bg-[#111113] border border-transparent hover:border-[#27272a] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Setup Instructions */}
            <div className="bg-[#111113] border border-[#1c1c1f] rounded-xl p-4 text-xs leading-relaxed text-[#a1a1aa]">
              <span className="font-semibold text-white">How to configure your API key:</span>
              <ol className="list-decimal list-inside space-y-1.5 mt-2 text-[#71717a]">
                <li>Register for a free account at <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 hover:underline">finnhub.io</a>.</li>
                <li>Copy your API key from the dashboard.</li>
                <li>Paste it below to save it in browser storage, or define <code className="text-[#a1a1aa] bg-[#27272a] px-1 rounded font-mono text-[10px]">VITE_FINNHUB_API_KEY</code> in a <code className="text-[#a1a1aa] bg-[#27272a] px-1 rounded font-mono text-[10px]">.env</code> file.</li>
              </ol>
            </div>

            {/* Key Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="api-key-input" className="text-[10px] font-semibold text-[#52525b] uppercase tracking-wider">
                API Key
              </label>
              <input
                id="api-key-input"
                type="password"
                value={modalKeyInput}
                onChange={e => setModalKeyInput(e.target.value)}
                placeholder="Paste key here..."
                className="w-full bg-[#111113] border border-[#27272a] rounded-xl px-3 py-2.5 text-sm text-[#f4f4f5] placeholder-[#3f3f46] focus:outline-none focus:border-[#52525b] transition-all duration-200"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 justify-end pt-2 border-t border-[#1c1c1f]">
              {apiKey && (
                <button
                  onClick={() => { clearApiKey(); setModalKeyInput(''); setShowSettingsModal(false) }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 transition-colors"
                >
                  Clear Key
                </button>
              )}
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#27272a] text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#111113] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all hover:scale-[1.02]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
