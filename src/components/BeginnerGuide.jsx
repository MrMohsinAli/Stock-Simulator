import {
  UserPlus, Search, ShoppingCart, BookOpen,
  TrendingUp, Layers, Users, DollarSign,
  Lightbulb,
} from 'lucide-react'
import { useStore } from '../store/StoreContext'


const STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Your Account',
    body: 'Registration is instant and free. You get $100,000 in virtual cash — no credit card, no real money required.',
    color: '#6366f1',
  },
  {
    step: '02',
    icon: Search,
    title: 'Search & Analyze',
    body: 'Use the search bar to find any ticker — AAPL, NVDA, TSLA and more. Select a stock to load its interactive chart.',
    color: '#10b981',
  },
  {
    step: '03',
    icon: ShoppingCart,
    title: 'Execute a Trade',
    body: 'Open the Trading Panel, choose Buy or Sell, enter a quantity, and confirm. Your portfolio updates instantly.',
    color: '#f59e0b',
  },
]

const CONCEPTS = [
  {
    icon: Layers,
    title: 'What is a Stock?',
    body: 'A tiny piece of ownership in a company. When the company grows, its stock price rises — and so does your stake.',
    color: '#6366f1',
  },
  {
    icon: Users,
    title: 'What is a Broker?',
    body: 'The middleman between buyers and sellers. Real-world examples: Robinhood, Fidelity, E*TRADE. Here, the simulator is your broker.',
    color: '#10b981',
  },
  {
    icon: TrendingUp,
    title: 'Bid-Ask Spread',
    body: 'Every stock has a Bid (buyer\'s max price) and an Ask (seller\'s min price). The gap between them is the spread.',
    color: '#f59e0b',
  },
  {
    icon: DollarSign,
    title: 'How Do I Make Money?',
    body: 'Buy low, sell high (Capital Gains). Or hold stocks that pay Dividends — a share of the company\'s profits on a schedule.',
    color: '#f43f5e',
  },
]

const GLOSSARY = [
  { term: 'PnL',           def: 'Profit & Loss — current value minus what you paid.' },
  { term: 'Avg Buy Price', def: 'Weighted average price paid per share across all orders.' },
  { term: 'Market Cap',    def: 'Total value of all outstanding shares of a company.' },
  { term: 'P/E Ratio',     def: 'Price divided by earnings per share. Lower can mean undervalued.' },
  { term: 'Paper Trading', def: 'Simulated trading with virtual money — zero real risk.' },
  { term: 'Portfolio',     def: 'All your holdings plus remaining cash, combined.' },
]


export default function BeginnerGuide() {
  const { setActiveView } = useStore()

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-12 space-y-16 fade-in">

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 pb-10 border-b border-[#1c1c1f]">
        <div>
          <div className="inline-flex items-center gap-2 bg-[#18181b] border border-[#27272a] px-3 py-1 rounded-full text-xs text-[#71717a] mb-4">
            <BookOpen className="w-3 h-3" />
            Beginner's Guide
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#f4f4f5] leading-snug mb-3">
            Learn the basics.<br />
            <span className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] bg-clip-text text-transparent">
              Trade without risk.
            </span>
          </h1>
          <p className="text-sm text-[#71717a] max-w-md leading-relaxed">
            $100,000 in virtual cash. Real market conditions. No real money ever at risk.
            The perfect environment to build trading intuition before going live.
          </p>
        </div>
      </div>

      <section className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-[#f4f4f5] mb-1">How it works</h2>
          <p className="text-sm text-[#52525b]">Three steps to your first simulated trade.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ step, icon: Icon, title, body, color }) => (
            <div
              key={step}
              className="bg-[#111113] border border-[#1c1c1f] rounded-2xl p-6 flex flex-col gap-4 hover:border-[#27272a] transition-colors duration-200"
            >
              {/* Step number + icon row */}
              <div className="flex items-center justify-between">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: color + '15', border: `1px solid ${color}30` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <span className="text-3xl font-black tabular-nums" style={{ color: '#222226' }}>
                  {step}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#f4f4f5]">{title}</h3>
              <p className="text-sm text-[#71717a] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-[#f4f4f5] mb-1">Investing basics</h2>
          <p className="text-sm text-[#52525b]">Core concepts every trader should understand.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {CONCEPTS.map(({ icon: Icon, title, body, color }) => (
            <div
              key={title}
              className="bg-[#111113] border border-[#1c1c1f] rounded-2xl p-6 flex flex-col gap-3 hover:border-[#27272a] transition-colors duration-200 group"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ background: color + '12', border: `1px solid ${color}25` }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <h3 className="text-sm font-semibold text-[#f4f4f5]">{title}</h3>
              <p className="text-sm text-[#71717a] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex gap-4 rounded-2xl border border-amber-500/15 bg-amber-500/5 p-6">
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Lightbulb className="w-4 h-4 text-amber-400" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-amber-300">Risk-Free Learning</h3>
          <p className="text-sm text-amber-200/60 leading-relaxed max-w-2xl">
            This is a <strong className="text-amber-200 font-medium">100% simulated environment</strong>.{' '}
            No real money is ever involved — making it the perfect sandbox to practice strategies
            and build market intuition before you trade with real capital.
          </p>
        </div>
      </div>

      <section className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-[#f4f4f5] mb-1">Quick glossary</h2>
          <p className="text-sm text-[#52525b]">Terms you'll see across the dashboard.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {GLOSSARY.map(({ term, def }) => (
            <div
              key={term}
              className="bg-[#111113] border border-[#1c1c1f] rounded-xl px-5 py-4 hover:border-[#27272a] transition-colors duration-150"
            >
              <p className="text-xs font-bold text-[#6366f1] uppercase tracking-wider mb-1.5">{term}</p>
              <p className="text-sm text-[#71717a] leading-relaxed">{def}</p>
            </div>
          ))}
        </div>
      </section>



    </div>
  )
}
