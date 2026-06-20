import { StoreProvider, useStore } from './store/StoreContext'
import Header from './components/Header'
import StockChart from './components/StockChart'
import TradingPanel from './components/TradingPanel'
import Watchlist from './components/Watchlist'
import PositionsTable from './components/PositionsTable'
import ToastContainer from './components/ToastContainer'
import BeginnerGuide from './components/BeginnerGuide'

function Dashboard() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8 space-y-8 fade-in">
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left + Center: Chart (spans 2 cols) */}
        <div className="lg:col-span-2 bg-[#111113] border border-[#1c1c1f] rounded-2xl p-6">
          <StockChart />
        </div>

        {/* Right Column: Trading + Watchlist */}
        <div className="flex flex-col gap-6">
          <TradingPanel />
          <Watchlist />
        </div>
      </div>

      {/* Bottom: Positions */}
      <PositionsTable />
    </div>
  )
}

function AppContent() {
  const { activeView, setActiveView } = useStore()

  return (
    <div className="min-h-screen bg-[#09090b]">
      <Header />
      <main>
        {activeView === 'dashboard' ? (
          <Dashboard />
        ) : (
          <BeginnerGuide onNavigateDashboard={() => setActiveView('dashboard')} />
        )}
      </main>
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  )
}
